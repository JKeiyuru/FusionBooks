// backend/src/modules/suppliers/supplier.routes.js
const express = require('express');
const { protect, authorize } = require('../../middleware/auth.middleware');
const {
  createSupplier,
  getSuppliers,
  getSupplier,
  updateSupplier,
  deleteSupplier,
  linkProductToSupplier,
  getSupplierStats,
} = require('./supplier.controller');

const router = express.Router();

// All routes require authentication
router.use(protect);

// Public (authenticated) routes
router.get('/', getSuppliers);
router.get('/stats/summary', authorize('admin'), getSupplierStats);
router.get('/:id', getSupplier);

// Admin only routes
router.use(authorize('admin'));
router.post('/', createSupplier);
router.put('/:id', updateSupplier);
router.delete('/:id', deleteSupplier);
router.post('/:id/products', linkProductToSupplier);

module.exports = router;