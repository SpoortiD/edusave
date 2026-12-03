const mongoose = require('mongoose');

const scholarshipBookmarkSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    scholarshipId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Scholarship',
      required: true,
    },
  },
  { timestamps: true }
);

scholarshipBookmarkSchema.index({ userId: 1, scholarshipId: 1 }, { unique: true });

module.exports = mongoose.model('ScholarshipBookmark', scholarshipBookmarkSchema);
