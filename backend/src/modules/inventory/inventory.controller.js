// backend/src/modules/inventory/inventory.controller.js
const InventoryLog = require('./inventory.model');
const Product = require('../products/product.model');

// @desc    Get all inventory logs
// @route   GET /api/inventory/logs
// @access  Private/Warehouse/Admin
const getInventoryLogs = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 20,
      productId,
      type,
      startDate,
      endDate,
      branch,
    } = req.query;

    const query = {};

    if (productId) query.productId = productId;
    if (type) query.type = type;
    if (branch) query.branch = branch;
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const logs = await InventoryLog.find(query)
      .populate('productId', 'name sku category')
      .populate('performedBy', 'name email')
      .populate('supplier', 'name contact')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await InventoryLog.countDocuments(query);

    // Get summary statistics
    const summary = await InventoryLog.aggregate([
      { $match: query },
      {
        $group: {
          _id: '$type',
          totalQuantity: { $sum: '$quantity' },
          count: { $sum: 1 },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      count: logs.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      summary,
      data: logs,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create inventory log (stock in/out/adjustment)
// @route   POST /api/inventory/logs
// @access  Private/Warehouse/Admin
const createInventoryLog = async (req, res, next) => {
  const session = await InventoryLog.startSession();
  session.startTransaction();

  try {
    const {
      productId,
      type,
      quantity,
      reason,
      reference,
      notes,
      cost,
      supplier,
    } = req.body;

    // Get current product
    const product = await Product.findById(productId).session(session);
    if (!product) {
      throw new Error('Product not found');
    }

    const previousStock = product.stock;
    let newStock = previousStock;

    // Calculate new stock based on type
    switch (type) {
      case 'IN':
        newStock = previousStock + quantity;
        break;
      case 'OUT':
        if (previousStock < quantity) {
          throw new Error('Insufficient stock');
        }
        newStock = previousStock - quantity;
        break;
      case 'ADJUSTMENT':
        newStock = quantity; // quantity is the new stock level
        break;
      default:
        throw new Error('Invalid inventory type');
    }

    // Update product stock
    product.stock = newStock;
    await product.save({ session });

    // Create inventory log
    const log = await InventoryLog.create([{
      productId,
      productName: product.name,
      sku: product.sku,
      type,
      quantity: type === 'ADJUSTMENT' ? Math.abs(newStock - previousStock) : quantity,
      previousStock,
      newStock,
      reason,
      reference,
      notes,
      performedBy: req.user.id,
      branch: req.user.branch,
      cost: cost || product.cost,
      supplier: supplier || product.supplier,
    }], { session });

    await session.commitTransaction();

    res.status(201).json({
      success: true,
      data: log[0],
      message: `Stock ${type.toLowerCase()} successfully`,
    });
  } catch (error) {
    await session.abortTransaction();
    next(error);
  } finally {
    session.endSession();
  }
};

// @desc    Get inventory summary
// @route   GET /api/inventory/summary
// @access  Private
const getInventorySummary = async (req, res, next) => {
  try {
    const { branch } = req.query;

    const query = branch ? { branch } : {};

    // Get total products and stock value
    const products = await Product.find(query);
    const totalProducts = products.length;
    const totalStockValue = products.reduce((sum, p) => sum + (p.stock * p.cost), 0);
    const totalRetailValue = products.reduce((sum, p) => sum + (p.stock * p.price), 0);
    const potentialProfit = totalRetailValue - totalStockValue;

    // Get low stock count
    const lowStockCount = products.filter(p => p.stock <= p.lowStockThreshold).length;

    // Get out of stock count
    const outOfStockCount = products.filter(p => p.stock === 0).length;

    // Get stock by category
    const stockByCategory = await Product.aggregate([
      { $match: query },
      {
        $group: {
          _id: '$category',
          totalProducts: { $sum: 1 },
          totalStock: { $sum: '$stock' },
          totalValue: { $sum: { $multiply: ['$stock', '$cost'] } },
        },
      },
    ]);

    // Get recent inventory movements (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const recentMovements = await InventoryLog.aggregate([
      {
        $match: {
          createdAt: { $gte: sevenDaysAgo },
          ...(branch && { branch }),
        },
      },
      {
        $group: {
          _id: '$type',
          totalQuantity: { $sum: '$quantity' },
          count: { $sum: 1 },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalProducts,
        totalStockValue,
        totalRetailValue,
        potentialProfit,
        lowStockCount,
        outOfStockCount,
        stockByCategory,
        recentMovements,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get product inventory history
// @route   GET /api/inventory/product/:productId
// @access  Private
const getProductInventoryHistory = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const { limit = 50 } = req.query;

    const logs = await InventoryLog.find({ productId })
      .populate('performedBy', 'name email')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      count: logs.length,
      data: logs,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Stock take - update multiple products
// @route   POST /api/inventory/stock-take
// @access  Private/Warehouse/Admin
const stockTake = async (req, res, next) => {
  const session = await InventoryLog.startSession();
  session.startTransaction();

  try {
    const { items, notes } = req.body;
    const logs = [];

    for (const item of items) {
      const product = await Product.findById(item.productId).session(session);
      if (!product) {
        throw new Error(`Product not found: ${item.productId}`);
      }

      const previousStock = product.stock;
      const newStock = item.quantity;
      const difference = newStock - previousStock;

      if (difference !== 0) {
        // Update product stock
        product.stock = newStock;
        await product.save({ session });

        // Create inventory log
        const log = await InventoryLog.create([{
          productId: product._id,
          productName: product.name,
          sku: product.sku,
          type: 'ADJUSTMENT',
          quantity: Math.abs(difference),
          previousStock,
          newStock,
          reason: 'stock_take',
          reference: `ST-${Date.now()}`,
          notes: notes || `Stock take adjustment: ${difference > 0 ? 'added' : 'removed'} ${Math.abs(difference)} units`,
          performedBy: req.user.id,
          branch: req.user.branch,
          cost: product.cost,
        }], { session });

        logs.push(log[0]);
      }
    }

    await session.commitTransaction();

    res.status(200).json({
      success: true,
      count: logs.length,
      data: logs,
      message: `Stock take completed. ${logs.length} products updated.`,
    });
  } catch (error) {
    await session.abortTransaction();
    next(error);
  } finally {
    session.endSession();
  }
};

module.exports = {
  getInventoryLogs,
  createInventoryLog,
  getInventorySummary,
  getProductInventoryHistory,
  stockTake,
};