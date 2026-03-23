// backend/src/modules/suppliers/supplier.controller.js
const Supplier = require('./supplier.model');
const Product = require('../products/product.model');

// @desc    Create supplier
// @route   POST /api/suppliers
// @access  Private/Admin
const createSupplier = async (req, res, next) => {
  try {
    const supplier = await Supplier.create({
      ...req.body,
      createdBy: req.user.id,
      branch: req.user.branch,
    });

    res.status(201).json({
      success: true,
      data: supplier,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all suppliers
// @route   GET /api/suppliers
// @access  Private
const getSuppliers = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 20,
      search,
      isActive,
      branch,
    } = req.query;

    const query = {};
    if (isActive !== undefined) query.isActive = isActive === 'true';
    if (branch) query.branch = branch;
    if (search) {
      query.$text = { $search: search };
    }

    const suppliers = await Supplier.find(query)
      .populate('productsSupplied.productId', 'name sku price')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Supplier.countDocuments(query);

    res.status(200).json({
      success: true,
      count: suppliers.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: suppliers,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single supplier
// @route   GET /api/suppliers/:id
// @access  Private
const getSupplier = async (req, res, next) => {
  try {
    const supplier = await Supplier.findById(req.params.id)
      .populate('productsSupplied.productId', 'name sku price cost stock');

    if (!supplier) {
      return res.status(404).json({
        success: false,
        message: 'Supplier not found',
      });
    }

    res.status(200).json({
      success: true,
      data: supplier,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update supplier
// @route   PUT /api/suppliers/:id
// @access  Private/Admin
const updateSupplier = async (req, res, next) => {
  try {
    let supplier = await Supplier.findById(req.params.id);

    if (!supplier) {
      return res.status(404).json({
        success: false,
        message: 'Supplier not found',
      });
    }

    supplier = await Supplier.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    res.status(200).json({
      success: true,
      data: supplier,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete supplier
// @route   DELETE /api/suppliers/:id
// @access  Private/Admin
const deleteSupplier = async (req, res, next) => {
  try {
    const supplier = await Supplier.findById(req.params.id);

    if (!supplier) {
      return res.status(404).json({
        success: false,
        message: 'Supplier not found',
      });
    }

    // Check if supplier has products
    const productsCount = await Product.countDocuments({ supplier: req.params.id });
    if (productsCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete supplier. ${productsCount} products are associated with this supplier.`,
      });
    }

    await supplier.remove();

    res.status(200).json({
      success: true,
      message: 'Supplier deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Link product to supplier
// @route   POST /api/suppliers/:id/products
// @access  Private/Admin
const linkProductToSupplier = async (req, res, next) => {
  try {
    const { productId, price } = req.body;
    const supplier = await Supplier.findById(req.params.id);

    if (!supplier) {
      return res.status(404).json({
        success: false,
        message: 'Supplier not found',
      });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    // Check if product already linked
    const alreadyLinked = supplier.productsSupplied.some(
      p => p.productId.toString() === productId
    );

    if (!alreadyLinked) {
      supplier.productsSupplied.push({
        productId,
        productName: product.name,
        sku: product.sku,
        lastPrice: price || product.cost,
      });
      await supplier.save();

      // Update product's supplier
      product.supplier = supplier._id;
      await product.save();
    }

    res.status(200).json({
      success: true,
      data: supplier,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get supplier statistics
// @route   GET /api/suppliers/stats/summary
// @access  Private/Admin
const getSupplierStats = async (req, res, next) => {
  try {
    const totalSuppliers = await Supplier.countDocuments();
    const activeSuppliers = await Supplier.countDocuments({ isActive: true });
    const topSuppliers = await Supplier.find()
      .sort({ totalSpent: -1 })
      .limit(5)
      .select('name totalSpent totalPurchases rating');

    const summary = {
      totalSuppliers,
      activeSuppliers,
      inactiveSuppliers: totalSuppliers - activeSuppliers,
      topSuppliers,
    };

    res.status(200).json({
      success: true,
      data: summary,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createSupplier,
  getSuppliers,
  getSupplier,
  updateSupplier,
  deleteSupplier,
  linkProductToSupplier,
  getSupplierStats,
};