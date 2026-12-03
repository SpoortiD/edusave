const mongoose = require('mongoose');

const marketplaceOrderSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MarketplaceProduct',
      required: true,
    },
    buyerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    sellerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    productTitle: {
      type: String,
      required: true,
      trim: true,
    },
    amount: {
      type: Number,
      required: true,
      min: [1, 'Order amount must be at least ₹1'],
    },
    status: {
      type: String,
      enum: ['pending_confirmation', 'completed', 'cancelled', 'rejected', 'refunded'],
      default: 'pending_confirmation',
      index: true,
    },
    pendingBuyerDot: {
      type: Boolean,
      default: false,
    },
    pendingSellerDot: {
      type: Boolean,
      default: false,
    },
    buyerConfirmedPayment: {
      type: Boolean,
      default: false,
    },
    sellerConfirmedReceipt: {
      type: Boolean,
      default: false,
    },
    paymentMethodNote: {
      type: String,
      trim: true,
      default: 'Direct student-to-student payment (UPI / Cash)',
    },
    completedAt: {
      type: Date,
      default: null,
    },
    cancelledAt: {
      type: Date,
      default: null,
    },
    refundedAt: {
      type: Date,
      default: null,
    },
    cancellationReason: {
      type: String,
      trim: true,
      default: '',
    },
    productImage: {
      type: String,
      trim: true,
      default: '',
    },
    // none → requested (buyer asked, not yet a refund) → issued (seller approved)
    refundStatus: {
      type: String,
      enum: ['none', 'requested', 'issued'],
      default: 'none',
    },
    refundReason: {
      type: String,
      trim: true,
      default: '',
    },
    refundRequestedAt: {
      type: Date,
      default: null,
    },
    refundRequestedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    refundRequestedByRole: {
      type: String,
      enum: ['buyer', 'seller', ''],
      default: '',
    },
    refundIssuedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    refundIssuedByRole: {
      type: String,
      enum: ['buyer', 'seller', ''],
      default: '',
    },
  },
  { timestamps: true }
);

// Prevent duplicate active orders (pending or completed) on the same product
marketplaceOrderSchema.index(
  { productId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: ['pending_confirmation', 'completed'] },
    },
  }
);

module.exports = mongoose.model('MarketplaceOrder', marketplaceOrderSchema);
