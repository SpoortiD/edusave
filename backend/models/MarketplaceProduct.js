const mongoose = require('mongoose');

const MARKETPLACE_CATEGORIES = [
  'Textbooks',
  'Electronics',
  'Furniture',
  'Study materials',
  'Notes',
  'Clothing',
  'Other',
];

const marketplaceProductSchema = new mongoose.Schema(
  {
    sellerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: [120, 'Product name cannot exceed 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
      trim: true,
      maxlength: [1200, 'Description cannot exceed 1200 characters'],
    },
    category: {
      type: String,
      enum: MARKETPLACE_CATEGORIES,
      required: [true, 'Category is required'],
    },
    price: {
      type: Number,
      required: [true, 'Price in INR is required'],
      min: [1, 'Price must be at least ₹1'],
    },
    condition: {
      type: String,
      enum: ['New', 'Used'],
      required: [true, 'Condition is required'],
    },
    images: [{ type: String }],
    contactMethod: {
      type: String,
      required: [true, 'Seller contact or preferred contact method is required'],
      trim: true,
      maxlength: [150, 'Contact method cannot exceed 150 characters'],
    },
    location: {
      type: String,
      trim: true,
      default: 'Campus',
      maxlength: [120, 'Location cannot exceed 120 characters'],
    },
    status: {
      type: String,
      enum: ['available', 'reserved', 'sold'],
      default: 'available',
      index: true,
    },
  },
  { timestamps: true }
);

marketplaceProductSchema.index({ title: 'text', description: 'text', category: 'text' });

module.exports = mongoose.model('MarketplaceProduct', marketplaceProductSchema);
module.exports.MARKETPLACE_CATEGORIES = MARKETPLACE_CATEGORIES;
