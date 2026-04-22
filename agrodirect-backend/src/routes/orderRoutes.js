/**
 * Order Routes
 * /api/orders/*
 */

const express = require('express');
const router = express.Router();
const {
  placeOrder, getOrders, getOrder, cancelOrder, updateOrderStatus,
} = require('../controllers/orderController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { validate } = require('../middleware/validate');
const validators = require('../utils/validators');

router.use(protect);

router.post('/', validators.placeOrder, validate, placeOrder);
router.get('/', getOrders);
router.get('/:id', getOrder);
router.put('/:id/cancel', cancelOrder);
router.put('/:id/status', authorize('admin', 'delivery'), updateOrderStatus);

module.exports = router;
