// backend/src/modules/sales/sale.routes.js
const express = require('express');
const { protect, authorize } = require('../../middleware/auth.middleware');
const {
  createSale,
  getSales,
  getSale,
  getDailySales,
} = require('./sale.controller');

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getSales)
  .post(authorize('cashier', 'admin'), createSale);

router.get('/daily/:date', authorize('admin', 'cashier'), getDailySales);
router.get('/:id', getSale);

module.exports = router;