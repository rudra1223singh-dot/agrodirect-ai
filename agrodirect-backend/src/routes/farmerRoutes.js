/**
 * Farmer Routes
 * /api/farmers/*
 */

const express = require('express');
const router = express.Router();
const {
  getFarmers, getFarmer, updateProfile, getEarnings, getFarmerOrders,
} = require('../controllers/farmerController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// Farmer protected routes (MUST be before /:id to avoid param interception)
router.put('/profile', protect, authorize('farmer'), updateProfile);
router.get('/dashboard/earnings', protect, authorize('farmer'), getEarnings);
router.get('/dashboard/orders', protect, authorize('farmer'), getFarmerOrders);

// Public routes (/:id LAST — catches any remaining param-based lookups)
router.get('/', getFarmers);
router.get('/:id', getFarmer);

module.exports = router;
