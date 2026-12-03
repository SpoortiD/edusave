const mongoose = require('mongoose');

const INCOME_CATEGORIES = [
  'Pocket Money',
  'Scholarship',
  'Part-time Job',
  'Marketplace Sale',
  'Marketplace Refund',
  'Other',
];

const EXPENSE_CATEGORIES = [
  'Food',
  'Travel',
  'Education',
  'Books',
  'Shopping',
  'Bills',
  'Marketplace Purchase',
  'Marketplace Refund Reversal',
  'Other',
];

const transactionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ['income', 'expense'],
      required: [true, 'Transaction type is required'],
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0.01, 'Amount must be greater than zero'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [200, 'Description cannot exceed 200 characters'],
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
      default: Date.now,
      index: true,
    },
    source: {
      type: String,
      enum: ['manual', 'marketplace'],
      default: 'manual',
    },
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MarketplaceOrder',
      default: null,
    },
    orderRole: {
      type: String,
      enum: ['buyer_purchase', 'seller_sale', 'buyer_refund', 'seller_refund_reversal', null],
      default: null,
    },
  },
  { timestamps: true }
);

transactionSchema.index({ userId: 1, date: -1 });
transactionSchema.index(
  { orderId: 1, userId: 1, orderRole: 1 },
  {
    unique: true,
    partialFilterExpression: { orderId: { $type: 'objectId' } },
  }
);

module.exports = mongoose.model('Transaction', transactionSchema);
module.exports.INCOME_CATEGORIES = INCOME_CATEGORIES;
module.exports.EXPENSE_CATEGORIES = EXPENSE_CATEGORIES;
