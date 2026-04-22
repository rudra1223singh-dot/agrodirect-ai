/**
 * Farmer Model
 * Extended profile for users with role "farmer".
 * Stores farm details, verification status, earnings, and bank info.
 * Aligned with frontend Farmer type: { id, name, farmName, location, rating, image, story, isVerified, specialties }
 */

const mongoose = require('mongoose');

const farmerSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    farmName: {
      type: String,
      required: [true, 'Please provide your farm name'],
      trim: true,
      maxlength: [150, 'Farm name cannot exceed 150 characters'],
    },
    location: {
      type: String,
      required: [true, 'Please provide your farm location'],
      trim: true,
    },
    story: {
      type: String,
      trim: true,
      maxlength: [1000, 'Story cannot exceed 1000 characters'],
      default: '',
    },
    rating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0,
    },
    totalReviews: {
      type: Number,
      default: 0,
    },
    image: {
      type: String,
      default: '',
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    specialties: {
      type: [String],
      default: [],
    },
    farmSize: {
      type: String,
      trim: true,
    },
    farmType: {
      type: String,
      enum: ['organic', 'conventional', 'mixed'],
      default: 'conventional',
    },
    description: {
      type: String,
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    bankDetails: {
      accountNo: { type: String, select: false },
      ifsc: { type: String, select: false },
      upiId: { type: String },
    },
    totalEarnings: {
      type: Number,
      default: 0,
    },
    totalOrders: {
      type: Number,
      default: 0,
    },
    documents: [
      {
        name: String,
        url: String,
        uploadedAt: { type: Date, default: Date.now },
      },
    ],
    approvedAt: {
      type: Date,
    },
    rejectionReason: {
      type: String,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual: populate user details
farmerSchema.virtual('user', {
  ref: 'User',
  localField: 'userId',
  foreignField: '_id',
  justOne: true,
});

// Virtual: populate farmer's products
farmerSchema.virtual('products', {
  ref: 'Product',
  localField: '_id',
  foreignField: 'farmerId',
});

// Indexes (userId index created automatically by `unique: true`)
farmerSchema.index({ isVerified: 1 });
farmerSchema.index({ rating: -1 });
farmerSchema.index({ location: 'text', farmName: 'text' });

module.exports = mongoose.model('Farmer', farmerSchema);
