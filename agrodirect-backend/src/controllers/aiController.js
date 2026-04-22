/**
 * AI Controller
 * Product recommendations, demand forecasting, price suggestions, trending.
 */

const Product = require('../models/Product');
const { asyncHandler, apiResponse } = require('../utils/helpers');
const aiService = require('../services/aiService');

/**
 * GET /api/ai/recommendations
 * Get personalized product recommendations for the logged-in user.
 */
exports.getRecommendations = asyncHandler(async (req, res) => {
  const products = await Product.find({ isActive: true })
    .sort({ rating: -1 })
    .limit(30)
    .lean();

  const userPrefs = {
    userId: req.user.id,
    role: req.user.role,
  };

  const recommendedIds = await aiService.getRecommendations(userPrefs, products);

  // Fetch full product data for recommended IDs
  const recommended = await Product.find({
    _id: { $in: recommendedIds },
    isActive: true,
  }).lean();

  apiResponse(res, 200, recommended, 'Recommendations fetched');
});

/**
 * GET /api/ai/trending
 * Get trending products.
 */
exports.getTrending = asyncHandler(async (req, res) => {
  const products = await Product.find({ isActive: true })
    .sort({ views: -1, totalSold: -1, rating: -1 })
    .limit(30)
    .lean();

  const trendingIds = await aiService.getTrendingAnalysis(products);

  const trending = await Product.find({
    _id: { $in: trendingIds },
    isActive: true,
  }).lean();

  apiResponse(res, 200, trending, 'Trending products fetched');
});

/**
 * GET /api/ai/demand-forecast
 * Get demand forecast data (serves the frontend analytics chart).
 */
exports.getDemandForecast = asyncHandler(async (req, res) => {
  const { category, region } = req.query;
  const forecast = await aiService.getDemandForecast(category, region);

  apiResponse(res, 200, forecast, 'Demand forecast generated');
});

/**
 * GET /api/ai/price-suggestions/:productId
 * Get AI price suggestion for a product.
 */
exports.getPriceSuggestion = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.productId).lean();
  if (!product) return apiResponse(res, 404, null, 'Product not found');

  // Get market data (avg price in same category)
  const marketData = await Product.aggregate([
    { $match: { category: product.category, isActive: true } },
    { $group: { _id: null, avgPrice: { $avg: '$price' }, count: { $sum: 1 } } },
  ]);

  const suggestion = await aiService.getPriceSuggestion(product, marketData[0] || {});

  apiResponse(res, 200, suggestion, 'Price suggestion generated');
});
