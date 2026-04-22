/**
 * Payment Controller
 * Razorpay payment order creation and verification.
 */

const Order = require('../models/Order');
const { asyncHandler, apiResponse } = require('../utils/helpers');
const {
  createRazorpayOrder,
  verifyRazorpayPayment,
} = require('../services/paymentService');

/**
 * POST /api/payments/create-order
 * Create a Razorpay order for an existing order.
 */
exports.createPaymentOrder = asyncHandler(async (req, res) => {
  const { orderId } = req.body;

  const order = await Order.findById(orderId);
  if (!order) return apiResponse(res, 404, null, 'Order not found');

  if (order.userId.toString() !== req.user.id.toString()) {
    return apiResponse(res, 403, null, 'Not authorized');
  }

  if (order.paymentStatus === 'completed') {
    return apiResponse(res, 400, null, 'Payment already completed');
  }

  const razorpayOrder = await createRazorpayOrder(
    order.totalAmount,
    order.orderNumber
  );

  order.razorpayOrderId = razorpayOrder.id;
  await order.save();

  apiResponse(res, 200, {
    orderId: razorpayOrder.id,
    amount: razorpayOrder.amount,
    currency: razorpayOrder.currency,
    orderNumber: order.orderNumber,
  }, 'Payment order created');
});

/**
 * POST /api/payments/verify
 * Verify Razorpay payment and update order.
 */
exports.verifyPayment = asyncHandler(async (req, res) => {
  const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;

  const isValid = verifyRazorpayPayment(
    razorpayOrderId,
    razorpayPaymentId,
    razorpaySignature
  );

  if (!isValid) {
    return apiResponse(res, 400, null, 'Payment verification failed');
  }

  const order = await Order.findOne({ razorpayOrderId });
  if (!order) return apiResponse(res, 404, null, 'Order not found');

  order.paymentStatus = 'completed';
  order.paymentId = razorpayPaymentId;
  order.deliveryStatus = 'confirmed';
  await order.save();

  apiResponse(res, 200, order, 'Payment verified successfully');
});

/**
 * GET /api/payments/history
 * Get payment history for the logged-in user.
 */
exports.getPaymentHistory = asyncHandler(async (req, res) => {
  const orders = await Order.find({
    userId: req.user.id,
    paymentStatus: { $ne: 'pending' },
  })
    .select('orderNumber totalAmount paymentStatus paymentMethod paymentId createdAt')
    .sort({ createdAt: -1 })
    .lean();

  apiResponse(res, 200, orders, 'Payment history fetched');
});
