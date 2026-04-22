/**
 * Waitlist Model
 * Captures beta signups from the frontend waitlist form.
 */

const mongoose = require('mongoose');

const waitlistSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    role: {
      type: String,
      enum: ['Consumer', 'Farmer', 'Investor', 'Delivery Partner'],
      default: 'Consumer',
    },
  },
  { timestamps: true }
);

// email index created automatically by `unique: true`

module.exports = mongoose.model('Waitlist', waitlistSchema);
