/**
 * Delivery Routes
 * /api/delivery/*
 */

const express = require('express');
const router = express.Router();
const {
  assignDeliveryPartner, getMyDeliveries,
  updateDeliveryStatus, trackDelivery,
} = require('../controllers/deliveryController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(protect);

router.put('/assign/:orderId', authorize('admin'), assignDeliveryPartner);
router.get('/my-deliveries', authorize('delivery'), getMyDeliveries);
router.put('/:orderId/update', authorize('delivery', 'admin'), updateDeliveryStatus);
router.get('/track/:orderId', trackDelivery);

module.exports = router;
