// backend/src/modules/sales/sale.controller.js
const Sale = require('./sale.model');
const Product = require('../products/product.model');
const InventoryLog = require('../inventory/inventory.model');

// @desc    Create sale
// @route   POST /api/sales
// @access  Private/Cashier
const createSale = async (req, res, next) => {
  const session = await Sale.startSession();
  session.startTransaction();

  try {
    const { items, payments, customerInfo, notes } = req.body;

    // Calculate totals
    let subtotal = 0;
    const processedItems = [];

    for (const item of items) {
      const product = await Product.findById(item.productId).session(session);

      if (!product) {
        throw new Error(`Product not found: ${item.productId}`);
      }

      if (product.stock < item.quantity) {
        throw new Error(`Insufficient stock for product: ${product.name}`);
      }

      const itemSubtotal = product.price * item.quantity;
      subtotal += itemSubtotal;

      processedItems.push({
        productId: product._id,
        name: product.name,
        quantity: item.quantity,
        price: product.price,
        cost: product.cost,
        discount: item.discount || 0,
        subtotal: itemSubtotal,
      });

      // Update stock
      product.stock -= item.quantity;
      await product.save({ session });

      // Create inventory log
      await InventoryLog.create([{
        productId: product._id,
        type: 'OUT',
        quantity: item.quantity,
        reason: 'sale',
        reference: 'pending-invoice',
        performedBy: req.user.id,
      }], { session });
    }

    const totalAmount = subtotal - (req.body.discount || 0);

    // Create sale
    const sale = await Sale.create([{
      items: processedItems,
      subtotal,
      discount: req.body.discount || 0,
      totalAmount,
      payments,
      customerInfo,
      notes,
      cashier: req.user.id,
      branch: req.user.branch,
    }], { session });

    // Update inventory logs with invoice number
    await InventoryLog.updateMany(
      { reference: 'pending-invoice' },
      { reference: sale[0].invoiceNumber },
      { session }
    );

    await session.commitTransaction();

    res.status(201).json({
      success: true,
      data: sale[0],
    });
  } catch (error) {
    await session.abortTransaction();
    next(error);
  } finally {
    session.endSession();
  }
};

// @desc    Get all sales
// @route   GET /api/sales
// @access  Private
const getSales = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, startDate, endDate, branch } = req.query;
    const query = {};

    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    if (branch) query.branch = branch;

    const sales = await Sale.find(query)
      .populate('cashier', 'name email')
      .populate('items.productId', 'name sku')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const total = await Sale.countDocuments(query);

    // Calculate summary
    const summary = await Sale.aggregate([
      { $match: query },
      {
        $group: {
          _id: null,
          totalSales: { $sum: '$totalAmount' },
          totalTransactions: { $sum: 1 },
          averageSale: { $avg: '$totalAmount' },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      count: sales.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      summary: summary[0] || { totalSales: 0, totalTransactions: 0, averageSale: 0 },
      data: sales,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single sale
// @route   GET /api/sales/:id
// @access  Private
const getSale = async (req, res, next) => {
  try {
    const sale = await Sale.findById(req.params.id)
      .populate('cashier', 'name email')
      .populate('items.productId', 'name sku price');

    if (!sale) {
      return res.status(404).json({
        success: false,
        message: 'Sale not found',
      });
    }

    res.status(200).json({
      success: true,
      data: sale,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get sales by date
// @route   GET /api/sales/daily/:date
// @access  Private
const getDailySales = async (req, res, next) => {
  try {
    const date = new Date(req.params.date);
    const startOfDay = new Date(date.setHours(0, 0, 0, 0));
    const endOfDay = new Date(date.setHours(23, 59, 59, 999));

    const sales = await Sale.find({
      createdAt: { $gte: startOfDay, $lte: endOfDay },
    }).populate('cashier', 'name');

    const summary = sales.reduce(
      (acc, sale) => {
        acc.total += sale.totalAmount;
        acc.count += 1;
        acc.paymentMethods[sale.payments[0].method] = 
          (acc.paymentMethods[sale.payments[0].method] || 0) + sale.totalAmount;
        return acc;
      },
      { total: 0, count: 0, paymentMethods: {} }
    );

    res.status(200).json({
      success: true,
      date: req.params.date,
      summary,
      sales,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createSale,
  getSales,
  getSale,
  getDailySales,
};