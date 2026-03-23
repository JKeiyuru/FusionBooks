// backend/src/modules/reports/report.controller.js
const Sale = require('../sales/sale.model');
const Product = require('../products/product.model');
const InventoryLog = require('../inventory/inventory.model');
const User = require('../users/user.model');
const mongoose = require('mongoose');

// @desc    Generate sales report
// @route   POST /api/reports/sales
// @access  Private/Admin
const generateSalesReport = async (req, res, next) => {
  try {
    const {
      startDate,
      endDate,
      branch,
      groupBy = 'day', // day, week, month, year
      format = 'json', // json, csv
    } = req.body;

    const matchQuery = {};
    
    if (startDate || endDate) {
      matchQuery.createdAt = {};
      if (startDate) matchQuery.createdAt.$gte = new Date(startDate);
      if (endDate) matchQuery.createdAt.$lte = new Date(endDate);
    }
    if (branch) matchQuery.branch = branch;

    // Determine date grouping format
    let dateFormat;
    switch (groupBy) {
      case 'day':
        dateFormat = { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } };
        break;
      case 'week':
        dateFormat = { $dateToString: { format: '%Y-%u', date: '$createdAt' } };
        break;
      case 'month':
        dateFormat = { $dateToString: { format: '%Y-%m', date: '$createdAt' } };
        break;
      case 'year':
        dateFormat = { $dateToString: { format: '%Y', date: '$createdAt' } };
        break;
      default:
        dateFormat = { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } };
    }

    // Sales aggregation
    const salesData = await Sale.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: dateFormat,
          totalSales: { $sum: '$totalAmount' },
          totalTransactions: { $sum: 1 },
          averageSale: { $avg: '$totalAmount' },
          totalDiscount: { $sum: '$discount' },
          paymentMethods: {
            $push: '$payments',
          },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Calculate totals
    const totals = await Sale.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalAmount' },
          totalTransactions: { $sum: 1 },
          totalDiscount: { $sum: '$discount' },
          averageTransaction: { $avg: '$totalAmount' },
        },
      },
    ]);

    // Payment method breakdown
    const paymentBreakdown = await Sale.aggregate([
      { $match: matchQuery },
      { $unwind: '$payments' },
      {
        $group: {
          _id: '$payments.method',
          total: { $sum: '$payments.amount' },
          count: { $sum: 1 },
        },
      },
    ]);

    // Top selling products
    const topProducts = await Sale.aggregate([
      { $match: matchQuery },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.productId',
          name: { $first: '$items.name' },
          totalQuantity: { $sum: '$items.quantity' },
          totalRevenue: { $sum: '$items.subtotal' },
          totalCost: { $sum: { $multiply: ['$items.quantity', '$items.cost'] } },
        },
      },
      {
        $project: {
          name: 1,
          totalQuantity: 1,
          totalRevenue: 1,
          totalCost: 1,
          profit: { $subtract: ['$totalRevenue', '$totalCost'] },
          profitMargin: {
            $multiply: [
              { $divide: [{ $subtract: ['$totalRevenue', '$totalCost'] }, '$totalRevenue'] },
              100,
            ],
          },
        },
      },
      { $sort: { totalRevenue: -1 } },
      { $limit: 10 },
    ]);

    // Cashier performance
    const cashierPerformance = await Sale.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: '$cashier',
          totalSales: { $sum: '$totalAmount' },
          totalTransactions: { $sum: 1 },
          averageSale: { $avg: '$totalAmount' },
        },
      },
      { $sort: { totalSales: -1 } },
      { $limit: 10 },
    ]);

    // Populate cashier names
    const cashierIds = cashierPerformance.map(c => c._id);
    const cashiers = await User.find({ _id: { $in: cashierIds } }).select('name email');
    const cashierPerformanceWithNames = cashierPerformance.map(perf => ({
      ...perf,
      cashier: cashiers.find(c => c._id.toString() === perf._id.toString()),
    }));

    const report = {
      period: {
        startDate,
        endDate,
        groupBy,
      },
      summary: totals[0] || {
        totalRevenue: 0,
        totalTransactions: 0,
        totalDiscount: 0,
        averageTransaction: 0,
      },
      salesOverTime: salesData,
      paymentBreakdown,
      topProducts,
      cashierPerformance: cashierPerformanceWithNames,
      generatedAt: new Date(),
      generatedBy: req.user.id,
    };

    // Handle CSV export
    if (format === 'csv') {
      const csvData = salesData.map(item => ({
        date: item._id,
        totalSales: item.totalSales,
        transactions: item.totalTransactions,
        averageSale: item.averageSale,
      }));
      
      // Simple CSV conversion
      const headers = ['Date', 'Total Sales', 'Transactions', 'Average Sale'];
      const csvRows = [headers.join(',')];
      csvData.forEach(row => {
        csvRows.push(Object.values(row).join(','));
      });
      const csv = csvRows.join('\n');

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=sales-report-${Date.now()}.csv`);
      return res.send(csv);
    }

    res.status(200).json({
      success: true,
      data: report,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Generate inventory report
// @route   POST /api/reports/inventory
// @access  Private/Admin
const generateInventoryReport = async (req, res, next) => {
  try {
    const { branch, category, lowStockOnly = false, format = 'json' } = req.body;

    const query = {};
    if (branch) query.branch = branch;
    if (category) query.category = category;
    if (lowStockOnly) {
      query.$expr = { $lte: ['$stock', '$lowStockThreshold'] };
    }

    const products = await Product.find(query)
      .populate('supplier', 'name contact');

    // Calculate summary
    const summary = {
      totalProducts: products.length,
      totalStockValue: products.reduce((sum, p) => sum + (p.stock * p.cost), 0),
      totalRetailValue: products.reduce((sum, p) => sum + (p.stock * p.price), 0),
      lowStockCount: products.filter(p => p.stock <= p.lowStockThreshold).length,
      outOfStockCount: products.filter(p => p.stock === 0).length,
      categories: [...new Set(products.map(p => p.category))].length,
    };

    // Stock by category
    const stockByCategory = {};
    products.forEach(product => {
      if (!stockByCategory[product.category]) {
        stockByCategory[product.category] = {
          count: 0,
          stockValue: 0,
          retailValue: 0,
        };
      }
      stockByCategory[product.category].count++;
      stockByCategory[product.category].stockValue += product.stock * product.cost;
      stockByCategory[product.category].retailValue += product.stock * product.price;
    });

    const report = {
      summary,
      stockByCategory,
      products: products.map(p => ({
        id: p._id,
        name: p.name,
        sku: p.sku,
        category: p.category,
        stock: p.stock,
        lowStockThreshold: p.lowStockThreshold,
        cost: p.cost,
        price: p.price,
        value: p.stock * p.cost,
        supplier: p.supplier?.name,
        status: p.stock === 0 ? 'Out of Stock' : p.stock <= p.lowStockThreshold ? 'Low Stock' : 'In Stock',
      })),
      generatedAt: new Date(),
      generatedBy: req.user.id,
    };

    if (format === 'csv') {
      const headers = ['Name', 'SKU', 'Category', 'Stock', 'Cost', 'Price', 'Value', 'Status'];
      const csvRows = [headers.join(',')];
      report.products.forEach(product => {
        csvRows.push([
          product.name,
          product.sku,
          product.category,
          product.stock,
          product.cost,
          product.price,
          product.value,
          product.status,
        ].join(','));
      });
      const csv = csvRows.join('\n');

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=inventory-report-${Date.now()}.csv`);
      return res.send(csv);
    }

    res.status(200).json({
      success: true,
      data: report,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Generate profit/loss report
// @route   POST /api/reports/profit-loss
// @access  Private/Admin
const generateProfitLossReport = async (req, res, next) => {
  try {
    const { startDate, endDate, branch } = req.body;

    const matchQuery = {};
    if (startDate || endDate) {
      matchQuery.createdAt = {};
      if (startDate) matchQuery.createdAt.$gte = new Date(startDate);
      if (endDate) matchQuery.createdAt.$lte = new Date(endDate);
    }
    if (branch) matchQuery.branch = branch;

    // Revenue from sales
    const revenueData = await Sale.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalAmount' },
          totalDiscount: { $sum: '$discount' },
        },
      },
    ]);

    const totalRevenue = revenueData[0]?.totalRevenue || 0;
    const totalDiscount = revenueData[0]?.totalDiscount || 0;

    // Cost of goods sold
    const cogsData = await Sale.aggregate([
      { $match: matchQuery },
      { $unwind: '$items' },
      {
        $group: {
          _id: null,
          totalCost: { $sum: { $multiply: ['$items.quantity', '$items.cost'] } },
        },
      },
    ]);

    const totalCOGS = cogsData[0]?.totalCost || 0;

    // Gross profit
    const grossProfit = totalRevenue - totalCOGS;
    const grossMargin = totalRevenue > 0 ? (grossProfit / totalRevenue) * 100 : 0;

    // Get product-level profitability
    const productProfitability = await Sale.aggregate([
      { $match: matchQuery },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.productId',
          name: { $first: '$items.name' },
          quantity: { $sum: '$items.quantity' },
          revenue: { $sum: '$items.subtotal' },
          cost: { $sum: { $multiply: ['$items.quantity', '$items.cost'] } },
        },
      },
      {
        $project: {
          name: 1,
          quantity: 1,
          revenue: 1,
          cost: 1,
          profit: { $subtract: ['$revenue', '$cost'] },
          margin: {
            $multiply: [
              { $divide: [{ $subtract: ['$revenue', '$cost'] }, '$revenue'] },
              100,
            ],
          },
        },
      },
      { $sort: { profit: -1 } },
      { $limit: 20 },
    ]);

    const report = {
      period: { startDate, endDate },
      summary: {
        totalRevenue,
        totalDiscount,
        totalCOGS,
        grossProfit,
        grossMargin,
      },
      productProfitability,
      generatedAt: new Date(),
      generatedBy: req.user.id,
    };

    res.status(200).json({
      success: true,
      data: report,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get dashboard statistics
// @route   GET /api/reports/dashboard
// @access  Private
const getDashboardStats = async (req, res, next) => {
  try {
    const { branch } = req.query;
    const today = new Date();
    const startOfDay = new Date(today.setHours(0, 0, 0, 0));
    const endOfDay = new Date(today.setHours(23, 59, 59, 999));
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    const query = branch ? { branch } : {};

    // Today's sales
    const todaySales = await Sale.aggregate([
      { $match: { ...query, createdAt: { $gte: startOfDay, $lte: endOfDay } } },
      {
        $group: {
          _id: null,
          total: { $sum: '$totalAmount' },
          count: { $sum: 1 },
        },
      },
    ]);

    // Week's sales
    const weekSales = await Sale.aggregate([
      { $match: { ...query, createdAt: { $gte: startOfWeek } } },
      {
        $group: {
          _id: null,
          total: { $sum: '$totalAmount' },
          count: { $sum: 1 },
        },
      },
    ]);

    // Month's sales
    const monthSales = await Sale.aggregate([
      { $match: { ...query, createdAt: { $gte: startOfMonth } } },
      {
        $group: {
          _id: null,
          total: { $sum: '$totalAmount' },
          count: { $sum: 1 },
        },
      },
    ]);

    // Low stock count
    const lowStockCount = await Product.countDocuments({
      ...query,
      $expr: { $lte: ['$stock', '$lowStockThreshold'] },
    });

    // Out of stock count
    const outOfStockCount = await Product.countDocuments({
      ...query,
      stock: 0,
    });

    // Recent sales
    const recentSales = await Sale.find(query)
      .populate('cashier', 'name')
      .sort({ createdAt: -1 })
      .limit(10);

    const stats = {
      today: {
        total: todaySales[0]?.total || 0,
        count: todaySales[0]?.count || 0,
      },
      week: {
        total: weekSales[0]?.total || 0,
        count: weekSales[0]?.count || 0,
      },
      month: {
        total: monthSales[0]?.total || 0,
        count: monthSales[0]?.count || 0,
      },
      inventory: {
        lowStock: lowStockCount,
        outOfStock: outOfStockCount,
      },
      recentSales,
    };

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  generateSalesReport,
  generateInventoryReport,
  generateProfitLossReport,
  getDashboardStats,
};