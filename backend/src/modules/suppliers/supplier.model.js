// backend/src/modules/suppliers/supplier.model.js
const mongoose = require('mongoose');

const supplierSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Supplier name is required'],
      trim: true,
      unique: true,
    },
    code: {
      type: String,
      unique: true,
      sparse: true,
    },
    contact: {
      phone: {
        type: String,
        required: [true, 'Phone number is required'],
      },
      email: {
        type: String,
        required: [true, 'Email is required'],
        lowercase: true,
        match: [
          /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
          'Please add a valid email',
        ],
      },
      website: String,
      alternativePhone: String,
    },
    address: {
      street: String,
      city: String,
      state: String,
      country: String,
      postalCode: String,
    },
    taxInfo: {
      taxId: String,
      taxType: {
        type: String,
        enum: ['VAT', 'GST', 'NONE'],
        default: 'VAT',
      },
      taxRate: {
        type: Number,
        default: 0,
        min: 0,
        max: 100,
      },
    },
    paymentTerms: {
      type: String,
      enum: ['immediate', 'net_7', 'net_15', 'net_30', 'net_45', 'net_60'],
      default: 'net_30',
    },
    productsSupplied: [
      {
        productId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Product',
        },
        productName: String,
        sku: String,
        lastPrice: Number,
      },
    ],
    notes: {
      type: String,
      maxlength: 1000,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    rating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0,
    },
    totalPurchases: {
      type: Number,
      default: 0,
    },
    totalSpent: {
      type: Number,
      default: 0,
    },
    lastOrderDate: Date,
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    branch: {
      type: String,
      default: 'main',
    },
  },
  {
    timestamps: true,
  }
);

// Generate supplier code before saving
supplierSchema.pre('save', async function (next) {
  if (!this.code) {
    const count = await this.constructor.countDocuments();
    this.code = `SUP-${(count + 1).toString().padStart(4, '0')}`;
  }
  next();
});

// Index for search
supplierSchema.index({ name: 'text', 'contact.email': 'text', 'contact.phone': 'text' });

module.exports = mongoose.model('Supplier', supplierSchema);