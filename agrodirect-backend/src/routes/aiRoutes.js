/**
 * AI Routes
 * /api/ai/*
 */

const express = require('express');
const router = express.Router();
const {
  getRecommendations, getTrending, getDemandForecast, getPriceSuggestion,
} = require('../controllers/aiController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { aiLimiter } = require('../middleware/rateLimiter');

router.use(aiLimiter);

// Public
router.get('/trending', getTrending);

// Protected
router.get('/recommendations', protect, getRecommendations);
router.get('/demand-forecast', protect, authorize('farmer', 'admin'), getDemandForecast);
router.get('/price-suggestions/:productId', protect, authorize('farmer'), getPriceSuggestion);

module.exports = router;
