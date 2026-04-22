/**
 * Review Model
 * Supports reviews for products, farmers, and delivery partners.
 */

const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    targetType: {
      type: String,
      enum: ['product', 'farmer', 'delivery'],
      required: true,
    },
    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: [1, 'Rating must be at least 1'],
      max: [5, 'Rating cannot exceed 5'],
    },
    comment: {
      type: String,
      trim: true,
      maxlength: [1000, 'Comment cannot exceed 1000 characters'],
    },
    images: [String],
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Prevent duplicate reviews
reviewSchema.index({ userId: 1, targetType: 1, targetId: 1 }, { unique: true });
reviewSchema.index({ targetType: 1, targetId: 1 });

// Static: calculate average rating for a target
reviewSchema.statics.calculateAvgRating = async function (targetType, targetId) {
  const result = await this.aggregate([
    { $match: { targetType, targetId } },
    { $group: { _id: null, avgRating: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);

  const avgRating = result.length > 0 ? Math.round(result[0].avgRating * 10) / 10 : 0;
  const count = result.length > 0 ? result[0].count : 0;

  // Update the target model's rating
  const Model = targetType === 'product'
    ? mongoose.model('Product')
    : mongoose.model('Farmer');

  if (targetType !== 'delivery') {
    await Model.findByIdAndUpdate(targetId, {
      rating: avgRating,
      totalReviews: count,
    });
  }
};

// Recalculate after save/remove
reviewSchema.post('save', function () {
  this.constructor.calculateAvgRating(this.targetType, this.targetId);
});

reviewSchema.post('findOneAndDelete', function (doc) {
  if (doc) {
    doc.constructor.calculateAvgRating(doc.targetType, doc.targetId);
  }
});

module.exports = mongoose.model('Review', reviewSchema);
