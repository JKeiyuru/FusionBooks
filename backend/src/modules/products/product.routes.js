// backend/src/modules/products/product.routes.js
const express = require('express');
const { protect, authorize } = require('../../middleware/auth.middleware');
const {
  createProduct,
  getProducts,
  getProduct,
  updateProduct,
  deleteProduct,
  updateStock,
  getLowStockProducts,
} = require('./product.controller');

const router = express.Router();

router.use(protect); // All routes require authentication

router.get('/low-stock', getLowStockProducts);
router.route('/')
  .get(getProducts)
  .post(authorize('admin', 'warehouse'), createProduct);

router.route('/:id')
  .get(getProduct)
  .put(authorize('admin', 'warehouse'), updateProduct)
  .delete(authorize('admin'), deleteProduct);

router.patch('/:id/stock', authorize('warehouse', 'admin'), updateStock);

module.exports = router;