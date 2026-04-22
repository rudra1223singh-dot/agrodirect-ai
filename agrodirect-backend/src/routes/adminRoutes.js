/**
 * Admin Routes
 * /api/admin/*
 */

const express = require('express');
const router = express.Router();
const {
  getDashboard, getUsers, updateUserStatus,
  getPendingFarmers, approveFarmer, getAllOrders, getRevenueReport,
} = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// All admin routes require admin role
router.use(protect, authorize('admin'));

router.get('/dashboard', getDashboard);
router.get('/users', getUsers);
router.put('/users/:id/status', updateUserStatus);
router.get('/farmers/pending', getPendingFarmers);
router.put('/farmers/:id/approve', approveFarmer);
router.get('/orders', getAllOrders);
router.get('/reports/revenue', getRevenueReport);

module.exports = router;
