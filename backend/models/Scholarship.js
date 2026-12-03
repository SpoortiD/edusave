const mongoose = require('mongoose');

const EDUCATION_LEVELS = [
  '1st PUC',
  '2nd PUC',
  'Diploma',
  'Graduation - 1st year',
  'Graduation - 2nd year',
  'Graduation - 3rd year',
  'Graduation - 4th year',
  'Dual Degree',
  'Postgraduate - 1st year',
  'Postgraduate - 2nd year',
  'Other courses',
];

const scholarshipSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, unique: true },
    organization: { type: String, required: true, trim: true },
    amountText: { type: String, required: true, trim: true },
    amountNumeric: { type: Number, default: 0 },
    deadline: { type: Date, default: null },
    deadlineDisplay: { type: String, default: 'Not announced' },
    status: {
      type: String,
      enum: ['Open', 'Upcoming', 'Closed'],
      default: 'Upcoming',
    },
    providerType: {
      type: String,
      enum: ['Government', 'Private'],
      required: true,
    },
    educationLevels: [{ type: String }],
    academicYears: [{ type: String }],
    courses: [{ type: String }],
    institution: { type: String, default: 'Not specified' },
    state: { type: String, default: 'All India' },
    country: { type: String, default: 'India' },
    description: { type: String, required: true },
    eligibilityCriteria: { type: String, required: true },
    incomeLimit: { type: String, default: 'Not specified' },
    requiredDocuments: [{ type: String }],
    tags: [{ type: String }],
    officialSourceUrl: { type: String, required: true },
    applicationUrl: { type: String, required: true },
    lastVerifiedDate: { type: Date, required: true },
  },
  { timestamps: true }
);

scholarshipSchema.index({ name: 'text', organization: 'text', description: 'text', tags: 'text' });

module.exports = mongoose.model('Scholarship', scholarshipSchema);
module.exports.EDUCATION_LEVELS = EDUCATION_LEVELS;
