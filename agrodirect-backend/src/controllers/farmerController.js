/**
 * Farmer Controller
 * Farmer profile management, earnings, and dashboard.
 */

const Farmer = require('../models/Farmer');
const Product = require('../models/Product');
const Order = require('../models/Order');
const { asyncHandler, apiResponse, buildPagination } = require('../utils/helpers');

/**
 * GET /api/farmers
 * List all verified farmers with pagination.
 */
exports.getFarmers = asyncHandler(async (req, res) => {
  const filter = { isVerified: true };

  if (req.query.search) {
    filter.$or = [
      { farmName: { $regex: req.query.search, $options: 'i' } },
      { location: { $regex: req.query.search, $options: 'i' } },
    ];
  }

  const total = await Farmer.countDocuments(filter);
  const { skip, limit, pagination } = buildPagination(req.query, total);

  const farmers = await Farmer.find(filter)
    .populate('userId', 'name email avatar')
    .sort({ rating: -1 })
    .skip(skip)
    .limit(limit)
    .lean();

  // Map to match frontend Farmer type shape
  const mapped = farmers.map((f) => ({
    id: f._id,
    name: f.userId?.name || '',
    farmName: f.farmName,
    location: f.location,
    rating: f.rating,
    image: f.image || f.userId?.avatar || '',
    story: f.story,
    isVerified: f.isVerified,
    specialties: f.specialties,
  }));

  apiResponse(res, 200, mapped, 'Farmers fetched', pagination);
});

/**
 * GET /api/farmers/:id
 * Get single farmer profile with products.
 */
exports.getFarmer = asyncHandler(async (req, res) => {
  const farmer = await Farmer.findById(req.params.id)
    .populate('userId', 'name email avatar phone')
    .lean();

  if (!farmer) {
    return apiResponse(res, 404, null, 'Farmer not found');
  }

  const products = await Product.find({ farmerId: farmer._id, isActive: true }).lean();

  apiResponse(res, 200, { farmer, products }, 'Farmer profile fetched');
});

/**
 * PUT /api/farmers/profile
 * Update own farmer profile.
 */
exports.updateProfile = asyncHandler(async (req, res) => {
  const farmer = await Farmer.findOne({ userId: req.user.id });

  if (!farmer) {
    return apiResponse(res, 404, null, 'Farmer profile not found');
  }

  const allowedFields = [
    'farmName', 'location', 'story', 'image', 'specialties',
    'farmSize', 'farmType', 'description', 'bankDetails',
  ];

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      farmer[field] = req.body[field];
    }
  });

  await farmer.save();

  apiResponse(res, 200, farmer, 'Farmer profile updated');
});

/**
 * GET /api/farmers/dashboard/earnings
 * Get earnings analytics for the logged-in farmer.
 */
exports.getEarnings = asyncHandler(async (req, res) => {
  const farmer = await Farmer.findOne({ userId: req.user.id });
  if (!farmer) return apiResponse(res, 404, null, 'Farmer profile not found');

  // Get completed orders containing this farmer's products
  const orders = await Order.find({
    'items.farmerId': farmer._id,
    paymentStatus: 'completed',
  }).lean();

  // Calculate earnings
  let totalEarnings = 0;
  let thisMonthEarnings = 0;
  const now = new Date();
  const firstOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  orders.forEach((order) => {
    order.items.forEach((item) => {
      if (item.farmerId && item.farmerId.toString() === farmer._id.toString()) {
        const earning = item.price * item.quantity;
        totalEarnings += earning;
        if (new Date(order.createdAt) >= firstOfMonth) {
          thisMonthEarnings += earning;
        }
      }
    });
  });

  apiResponse(res, 200, {
    totalEarnings,
    thisMonthEarnings,
    totalOrders: orders.length,
    averageOrderValue: orders.length > 0 ? totalEarnings / orders.length : 0,
  }, 'Earnings fetched');
});

/**
 * GET /api/farmers/dashboard/orders
 * Get orders received by the logged-in farmer.
 */
exports.getFarmerOrders = asyncHandler(async (req, res) => {
  const farmer = await Farmer.findOne({ userId: req.user.id });
  if (!farmer) return apiResponse(res, 404, null, 'Farmer profile not found');

  const orders = await Order.find({
    'items.farmerId': farmer._id,
  })
    .populate('userId', 'name email')
    .sort({ createdAt: -1 })
    .lean();

  apiResponse(res, 200, orders, 'Farmer orders fetched');
});
