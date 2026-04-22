/**
 * Review Controller
 * Create, read reviews for products, farmers, and delivery.
 */

const Review = require('../models/Review');
const { asyncHandler, apiResponse, buildPagination } = require('../utils/helpers');

/**
 * POST /api/reviews
 * Create a review.
 */
exports.createReview = asyncHandler(async (req, res) => {
  const { targetType, targetId, rating, comment, images } = req.body;

  // Check for duplicate review
  const existing = await Review.findOne({
    userId: req.user.id,
    targetType,
    targetId,
  });

  if (existing) {
    return apiResponse(res, 400, null, 'You have already reviewed this item');
  }

  const review = await Review.create({
    userId: req.user.id,
    targetType,
    targetId,
    rating,
    comment,
    images: images || [],
  });

  apiResponse(res, 201, review, 'Review submitted');
});

/**
 * GET /api/reviews/product/:productId
 * Get reviews for a product.
 */
exports.getProductReviews = asyncHandler(async (req, res) => {
  const filter = { targetType: 'product', targetId: req.params.productId };
  const total = await Review.countDocuments(filter);
  const { skip, limit, pagination } = buildPagination(req.query, total);

  const reviews = await Review.find(filter)
    .populate('userId', 'name avatar')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean();

  apiResponse(res, 200, reviews, 'Product reviews fetched', pagination);
});

/**
 * GET /api/reviews/farmer/:farmerId
 * Get reviews for a farmer.
 */
exports.getFarmerReviews = asyncHandler(async (req, res) => {
  const filter = { targetType: 'farmer', targetId: req.params.farmerId };
  const total = await Review.countDocuments(filter);
  const { skip, limit, pagination } = buildPagination(req.query, total);

  const reviews = await Review.find(filter)
    .populate('userId', 'name avatar')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean();

  apiResponse(res, 200, reviews, 'Farmer reviews fetched', pagination);
});
