/**
 * Order Controller
 * Order placement, tracking, cancellation, and history.
 */

const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const { asyncHandler, apiResponse, buildPagination } = require('../utils/helpers');
const { sendOrderConfirmation } = require('../services/notificationService');

/**
 * POST /api/orders
 * Place an order from user's cart.
 */
exports.placeOrder = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ userId: req.user.id })
    .populate('items.productId');

  if (!cart || cart.items.length === 0) {
    return apiResponse(res, 400, null, 'Cart is empty');
  }

  // Build order items and validate stock
  const orderItems = [];
  let subtotal = 0;

  for (const item of cart.items) {
    const product = item.productId;
    if (!product || !product.isActive) {
      return apiResponse(res, 400, null, 'A product in your cart is no longer available');
    }
    if (product.stock < item.quantity) {
      return apiResponse(res, 400, null, `Insufficient stock for "${product.name}". Available: ${product.stock}`);
    }

    orderItems.push({
      productId: product._id,
      name: product.name,
      image: product.image,
      price: product.price,
      quantity: item.quantity,
      farmerId: product.farmerId,
    });

    subtotal += product.price * item.quantity;
  }

  const deliveryFee = subtotal >= 500 ? 0 : 40; // Free delivery above ₹500
  const totalAmount = subtotal + deliveryFee - (req.body.discount || 0);

  const order = await Order.create({
    userId: req.user.id,
    items: orderItems,
    subtotal,
    deliveryFee,
    discount: req.body.discount || 0,
    totalAmount,
    shippingAddress: req.body.shippingAddress,
    paymentMethod: req.body.paymentMethod || 'razorpay',
    notes: req.body.notes,
    estimatedDelivery: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // +2 days
  });

  // Deduct stock
  for (const item of orderItems) {
    await Product.findByIdAndUpdate(item.productId, {
      $inc: { stock: -item.quantity, totalSold: item.quantity },
    });
  }

  // Clear cart
  cart.items = [];
  await cart.save();

  // Send confirmation email
  await sendOrderConfirmation(req.user.email, order);

  apiResponse(res, 201, order, 'Order placed successfully');
});

/**
 * GET /api/orders
 * Get user's order history.
 */
exports.getOrders = asyncHandler(async (req, res) => {
  const filter = { userId: req.user.id };

  if (req.query.status) {
    filter.deliveryStatus = req.query.status;
  }

  const total = await Order.countDocuments(filter);
  const { skip, limit, pagination } = buildPagination(req.query, total);

  const orders = await Order.find(filter)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean();

  apiResponse(res, 200, orders, 'Orders fetched', pagination);
});

/**
 * GET /api/orders/:id
 * Get single order details.
 */
exports.getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate('deliveryPartnerId', 'name phone')
    .lean();

  if (!order) {
    return apiResponse(res, 404, null, 'Order not found');
  }

  // Verify ownership (unless admin)
  if (order.userId.toString() !== req.user.id.toString() && req.user.role !== 'admin') {
    return apiResponse(res, 403, null, 'Not authorized to view this order');
  }

  apiResponse(res, 200, order, 'Order fetched');
});

/**
 * PUT /api/orders/:id/cancel
 * Cancel an order (only if still processing).
 */
exports.cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);

  if (!order) {
    return apiResponse(res, 404, null, 'Order not found');
  }

  if (order.userId.toString() !== req.user.id.toString()) {
    return apiResponse(res, 403, null, 'Not authorized');
  }

  const cancellable = ['processing', 'confirmed'];
  if (!cancellable.includes(order.deliveryStatus)) {
    return apiResponse(res, 400, null, `Cannot cancel order with status "${order.deliveryStatus}"`);
  }

  order.deliveryStatus = 'cancelled';
  order.cancelReason = req.body.reason || 'Cancelled by customer';
  order.cancelledAt = new Date();

  // Restore stock
  for (const item of order.items) {
    await Product.findByIdAndUpdate(item.productId, {
      $inc: { stock: item.quantity, totalSold: -item.quantity },
    });
  }

  // Mark for refund if payment was completed
  if (order.paymentStatus === 'completed') {
    order.refundStatus = 'requested';
  }

  await order.save();

  apiResponse(res, 200, order, 'Order cancelled');
});

/**
 * PUT /api/orders/:id/status
 * Update delivery status (admin/delivery partner).
 */
exports.updateOrderStatus = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);

  if (!order) {
    return apiResponse(res, 404, null, 'Order not found');
  }

  const { deliveryStatus, estimatedDelivery } = req.body;

  if (deliveryStatus) order.deliveryStatus = deliveryStatus;
  if (estimatedDelivery) order.estimatedDelivery = estimatedDelivery;

  if (deliveryStatus === 'delivered') {
    order.deliveredAt = new Date();
  }

  await order.save();

  apiResponse(res, 200, order, 'Order status updated');
});
