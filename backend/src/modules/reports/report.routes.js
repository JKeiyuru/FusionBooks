// backend/src/modules/reports/report.routes.js
const express = require('express');
const { protect, authorize } = require('../../middleware/auth.middleware');
const {
  generateSalesReport,
  generateInventoryReport,
  generateProfitLossReport,
  getDashboardStats,
} = require('./report.controller');

const router = express.Router();

// All report routes require authentication
router.use(protect);

// Dashboard stats - available to all authenticated users
router.get('/dashboard', getDashboardStats);

// Admin only report generation
router.use(authorize('admin'));
router.post('/sales', generateSalesReport);
router.post('/inventory', generateInventoryReport);
router.post('/profit-loss', generateProfitLossReport);

module.exports = router;