// backend/src/modules/inventory/inventory.routes.js
const express = require('express');
const { protect, authorize } = require('../../middleware/auth.middleware');
const {
  getInventoryLogs,
  createInventoryLog,
  getInventorySummary,
  getProductInventoryHistory,
  stockTake,
} = require('./inventory.controller');

const router = express.Router();

// All routes require authentication
router.use(protect);

// Public (authenticated) routes
router.get('/logs', getInventoryLogs);
router.get('/summary', getInventorySummary);
router.get('/product/:productId', getProductInventoryHistory);

// Warehouse and admin only routes
router.use(authorize('warehouse', 'admin'));
router.post('/logs', createInventoryLog);
router.post('/stock-take', stockTake);

module.exports = router;