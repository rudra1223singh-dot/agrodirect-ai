/**
 * Delivery Controller
 * Delivery partner assignment, tracking, and status updates.
 */

const Order = require('../models/Order');
const { asyncHandler, apiResponse } = require('../utils/helpers');

/**
 * PUT /api/delivery/assign/:orderId
 * Assign a delivery partner to an order (admin).
 */
exports.assignDeliveryPartner = asyncHandler(async (req, res) => {
  const { deliveryPartnerId } = req.body;
  const order = await Order.findById(req.params.orderId);

  if (!order) return apiResponse(res, 404, null, 'Order not found');

  order.deliveryPartnerId = deliveryPartnerId;
  order.deliveryStatus = 'shipped';
  await order.save();

  apiResponse(res, 200, order, 'Delivery partner assigned');
});

/**
 * GET /api/delivery/my-deliveries
 * Get deliveries assigned to the logged-in delivery partner.
 */
exports.getMyDeliveries = asyncHandler(async (req, res) => {
  const orders = await Order.find({ deliveryPartnerId: req.user.id })
    .populate('userId', 'name phone')
    .sort({ createdAt: -1 })
    .lean();

  apiResponse(res, 200, orders, 'My deliveries fetched');
});

/**
 * PUT /api/delivery/:orderId/update
 * Update delivery status and ETA.
 */
exports.updateDeliveryStatus = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.orderId);
  if (!order) return apiResponse(res, 404, null, 'Order not found');

  if (order.deliveryPartnerId?.toString() !== req.user.id.toString() && req.user.role !== 'admin') {
    return apiResponse(res, 403, null, 'Not authorized');
  }

  const { deliveryStatus, estimatedDelivery } = req.body;
  if (deliveryStatus) order.deliveryStatus = deliveryStatus;
  if (estimatedDelivery) order.estimatedDelivery = estimatedDelivery;
  if (deliveryStatus === 'delivered') order.deliveredAt = new Date();

  await order.save();

  apiResponse(res, 200, order, 'Delivery status updated');
});

/**
 * GET /api/delivery/track/:orderId
 * Track delivery status (any authenticated user).
 */
exports.trackDelivery = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.orderId)
    .select('orderNumber deliveryStatus estimatedDelivery deliveredAt deliveryPartnerId shippingAddress')
    .populate('deliveryPartnerId', 'name phone')
    .lean();

  if (!order) return apiResponse(res, 404, null, 'Order not found');

  apiResponse(res, 200, order, 'Delivery tracking info');
});
