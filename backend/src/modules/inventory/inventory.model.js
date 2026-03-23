// backend/src/modules/inventory/inventory.model.js
const mongoose = require('mongoose');

const inventoryLogSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
      index: true,
    },
    productName: {
      type: String,
      required: true,
    },
    sku: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ['IN', 'OUT', 'ADJUSTMENT', 'RETURN'],
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: [0, 'Quantity cannot be negative'],
    },
    previousStock: {
      type: Number,
      required: true,
    },
    newStock: {
      type: Number,
      required: true,
    },
    reason: {
      type: String,
      enum: ['purchase', 'sale', 'return', 'damage', 'theft', 'adjustment', 'stock_take'],
      required: true,
    },
    reference: {
      type: String,
      comment: 'Reference number (invoice, purchase order, etc.)',
    },
    notes: {
      type: String,
      maxlength: 500,
    },
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    branch: {
      type: String,
      default: 'main',
    },
    cost: {
      type: Number,
      min: 0,
    },
    supplier: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Supplier',
    },
  },
  {
    timestamps: true,
  }
);

// Index for efficient queries
inventoryLogSchema.index({ createdAt: -1 });
inventoryLogSchema.index({ productId: 1, createdAt: -1 });
inventoryLogSchema.index({ type: 1, createdAt: -1 });

module.exports = mongoose.model('InventoryLog', inventoryLogSchema);