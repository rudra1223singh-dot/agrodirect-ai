/**
 * Review Routes
 * /api/reviews/*
 */

const express = require('express');
const router = express.Router();
const {
  createReview, getProductReviews, getFarmerReviews,
} = require('../controllers/reviewController');
const { protect } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validate');
const validators = require('../utils/validators');

// Public routes
router.get('/product/:productId', getProductReviews);
router.get('/farmer/:farmerId', getFarmerReviews);

// Protected
router.post('/', protect, validators.createReview, validate, createReview);

module.exports = router;
