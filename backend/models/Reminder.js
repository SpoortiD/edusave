const mongoose = require('mongoose');

const REMINDER_TYPES = [
  'Interview',
  'Exam',
  'Meeting',
  'Assignment',
  'Personal',
  'Other',
];

const reminderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Reminder title is required'],
      trim: true,
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    type: {
      type: String,
      enum: REMINDER_TYPES,
      required: [true, 'Reminder type is required'],
      default: 'Personal',
    },
    remindAt: {
      type: Date,
      required: [true, 'Date and time are required'],
      index: true,
    },
  },
  { timestamps: true }
);

reminderSchema.index({ userId: 1, remindAt: 1 });

module.exports = mongoose.model('Reminder', reminderSchema);
module.exports.REMINDER_TYPES = REMINDER_TYPES;
