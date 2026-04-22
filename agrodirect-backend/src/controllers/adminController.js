/**
 * Admin Controller
 * Dashboard stats, user management, farmer approvals, order management.
 */

const User = require('../models/User');
const Farmer = require('../models/Farmer');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Waitlist = require('../models/Waitlist');
const { asyncHandler, apiResponse, buildPagination } = require('../utils/helpers');

/**
 * GET /api/admin/dashboard
 * Get aggregated dashboard statistics.
 */
exports.getDashboard = asyncHandler(async (req, res) => {
  const [
    totalUsers, totalFarmers, totalProducts, totalOrders,
    pendingFarmers, activeProducts, waitlistCount,
  ] = await Promise.all([
    User.countDocuments({ isActive: true }),
    Farmer.countDocuments({ isVerified: true }),
    Product.countDocuments({ isActive: true }),
    Order.countDocuments(),
    Farmer.countDocuments({ isVerified: false }),
    Product.countDocuments({ isActive: true, stock: { $gt: 0 } }),
    Waitlist.countDocuments(),
  ]);

  // Revenue
  const revenueResult = await Order.aggregate([
    { $match: { paymentStatus: 'completed' } },
    { $group: { _id: null, total: { $sum: '$totalAmount' }, count: { $sum: 1 } } },
  ]);

  const totalRevenue = revenueResult.length > 0 ? revenueResult[0].total : 0;
  const paidOrders = revenueResult.length > 0 ? revenueResult[0].count : 0;

  // Recent orders
  const recentOrders = await Order.find()
    .populate('userId', 'name email')
    .sort({ createdAt: -1 })
    .limit(10)
    .lean();

  apiResponse(res, 200, {
    stats: {
      totalUsers,
      totalFarmers,
      totalProducts,
      totalOrders,
      pendingFarmers,
      activeProducts,
      waitlistCount,
      totalRevenue,
      paidOrders,
    },
    recentOrders,
  }, 'Dashboard stats fetched');
});

/**
 * GET /api/admin/users
 * List all users with pagination.
 */
exports.getUsers = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.role) filter.role = req.query.role;
  if (req.query.search) {
    filter.$or = [
      { name: { $regex: req.query.search, $options: 'i' } },
      { email: { $regex: req.query.search, $options: 'i' } },
    ];
  }

  const total = await User.countDocuments(filter);
  const { skip, limit, pagination } = buildPagination(req.query, total);

  const users = await User.find(filter)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean();

  apiResponse(res, 200, users, 'Users fetched', pagination);
});

/**
 * PUT /api/admin/users/:id/status
 * Activate or deactivate a user.
 */
exports.updateUserStatus = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { isActive: req.body.isActive },
    { new: true }
  );

  if (!user) return apiResponse(res, 404, null, 'User not found');

  apiResponse(res, 200, user, `User ${req.body.isActive ? 'activated' : 'deactivated'}`);
});

/**
 * GET /api/admin/farmers/pending
 * Get farmers awaiting approval.
 */
exports.getPendingFarmers = asyncHandler(async (req, res) => {
  const farmers = await Farmer.find({ isVerified: false })
    .populate('userId', 'name email phone createdAt')
    .sort({ createdAt: -1 })
    .lean();

  apiResponse(res, 200, farmers, 'Pending farmers fetched');
});

/**
 * PUT /api/admin/farmers/:id/approve
 * Approve or reject a farmer.
 */
exports.approveFarmer = asyncHandler(async (req, res) => {
  const farmer = await Farmer.findById(req.params.id);
  if (!farmer) return apiResponse(res, 404, null, 'Farmer not found');

  const { approved, rejectionReason } = req.body;

  if (approved) {
    farmer.isVerified = true;
    farmer.approvedAt = new Date();
    farmer.rejectionReason = undefined;
  } else {
    farmer.isVerified = false;
    farmer.rejectionReason = rejectionReason || 'Application rejected';
  }

  await farmer.save();

  apiResponse(res, 200, farmer, `Farmer ${approved ? 'approved' : 'rejected'}`);
});

/**
 * GET /api/admin/orders
 * Get all orders (admin view).
 */
exports.getAllOrders = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status) filter.deliveryStatus = req.query.status;
  if (req.query.payment) filter.paymentStatus = req.query.payment;

  const total = await Order.countDocuments(filter);
  const { skip, limit, pagination } = buildPagination(req.query, total);

  const orders = await Order.find(filter)
    .populate('userId', 'name email')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean();

  apiResponse(res, 200, orders, 'All orders fetched', pagination);
});

/**
 * GET /api/admin/reports/revenue
 * Revenue report by time period.
 */
exports.getRevenueReport = asyncHandler(async (req, res) => {
  const days = parseInt(req.query.days, 10) || 30;
  const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const dailyRevenue = await Order.aggregate([
    {
      $match: {
        paymentStatus: 'completed',
        createdAt: { $gte: startDate },
      },
    },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        revenue: { $sum: '$totalAmount' },
        orders: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  apiResponse(res, 200, dailyRevenue, 'Revenue report generated');
});
