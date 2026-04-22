/**
 * Payment Routes
 * /api/payments/*
 */

const express = require('express');
const router = express.Router();
const {
  createPaymentOrder, verifyPayment, getPaymentHistory,
} = require('../controllers/paymentController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/create-order', createPaymentOrder);
router.post('/verify', verifyPayment);
router.get('/history', getPaymentHistory);

module.exports = router;
