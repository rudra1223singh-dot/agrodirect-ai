/**
 * Product Controller
 * Full CRUD + search, filter, sort, pagination for marketplace.
 */

const Product = require('../models/Product');
const Farmer = require('../models/Farmer');
const { asyncHandler, apiResponse, buildPagination, buildSort } = require('../utils/helpers');
const { generateProductQR } = require('../utils/qrGenerator');

/**
 * GET /api/products
 * List products with filtering, search, sort, pagination.
 * Supports: ?category=Fruits&search=avocado&sort=-price&page=1&limit=20&organic=true
 */
exports.getProducts = asyncHandler(async (req, res) => {
  const filter = { isActive: true };

  // Category filter (matches frontend filter buttons)
  if (req.query.category && req.query.category !== 'All') {
    filter.category = req.query.category;
  }

  // Organic filter
  if (req.query.organic === 'true') {
    filter.isOrganic = true;
  }

  // Price range
  if (req.query.minPrice || req.query.maxPrice) {
    filter.price = {};
    if (req.query.minPrice) filter.price.$gte = parseFloat(req.query.minPrice);
    if (req.query.maxPrice) filter.price.$lte = parseFloat(req.query.maxPrice);
  }

  // Text search
  if (req.query.search) {
    filter.$text = { $search: req.query.search };
  }

  // Farmer filter
  if (req.query.farmerId) {
    filter.farmerId = req.query.farmerId;
  }

  const total = await Product.countDocuments(filter);
  const { skip, limit, pagination } = buildPagination(req.query, total);
  const sort = buildSort(req.query.sort);

  const products = await Product.find(filter)
    .sort(sort)
    .skip(skip)
    .limit(limit)
    .lean();

  apiResponse(res, 200, products, 'Products fetched', pagination);
});

/**
 * GET /api/products/:id
 * Get single product with farmer info.
 */
exports.getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id)
    .populate('farmerId', 'farmName location rating isVerified image')
    .lean();

  if (!product) {
    return apiResponse(res, 404, null, 'Product not found');
  }

  // Increment views
  await Product.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } });

  apiResponse(res, 200, product, 'Product fetched');
});

/**
 * POST /api/products
 * Create product (farmer only).
 */
exports.createProduct = asyncHandler(async (req, res) => {
  // Find farmer profile for this user
  const farmer = await Farmer.findOne({ userId: req.user.id });
  if (!farmer) {
    return apiResponse(res, 403, null, 'You must have a farmer profile to add products');
  }

  req.body.farmerId = farmer._id;
  req.body.farmerName = req.user.name;

  const product = await Product.create(req.body);

  // Generate QR code for traceability
  const qrCode = await generateProductQR(product._id, farmer._id, product.harvestDate);
  if (qrCode) {
    product.qrCode = qrCode;
    await product.save();
  }

  apiResponse(res, 201, product, 'Product created');
});

/**
 * PUT /api/products/:id
 * Update product (owner farmer only).
 */
exports.updateProduct = asyncHandler(async (req, res) => {
  let product = await Product.findById(req.params.id);

  if (!product) {
    return apiResponse(res, 404, null, 'Product not found');
  }

  // Verify ownership
  const farmer = await Farmer.findOne({ userId: req.user.id });
  if (!farmer || product.farmerId.toString() !== farmer._id.toString()) {
    return apiResponse(res, 403, null, 'Not authorized to update this product');
  }

  // Prevent changing ownership
  delete req.body.farmerId;
  delete req.body.farmerName;

  product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  apiResponse(res, 200, product, 'Product updated');
});

/**
 * DELETE /api/products/:id
 * Soft delete product (owner farmer only).
 */
exports.deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    return apiResponse(res, 404, null, 'Product not found');
  }

  const farmer = await Farmer.findOne({ userId: req.user.id });
  if (!farmer || product.farmerId.toString() !== farmer._id.toString()) {
    return apiResponse(res, 403, null, 'Not authorized to delete this product');
  }

  product.isActive = false;
  await product.save();

  apiResponse(res, 200, null, 'Product deleted');
});

/**
 * GET /api/products/categories/list
 * Get list of all categories.
 */
exports.getCategories = asyncHandler(async (req, res) => {
  const categories = ['All', 'Vegetables', 'Fruits', 'Dairy', 'Organic', 'Grains'];

  // Get counts per category
  const counts = await Product.aggregate([
    { $match: { isActive: true } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
  ]);

  const totalProducts = await Product.countDocuments({ isActive: true });

  const result = categories.map((cat) => {
    if (cat === 'All') return { name: cat, count: totalProducts };
    const found = counts.find((c) => c._id === cat);
    return { name: cat, count: found ? found.count : 0 };
  });

  apiResponse(res, 200, result, 'Categories fetched');
});

/**
 * GET /api/products/farmer/:farmerId
 * Get all products by a specific farmer.
 */
exports.getProductsByFarmer = asyncHandler(async (req, res) => {
  const products = await Product.find({
    farmerId: req.params.farmerId,
    isActive: true,
  }).lean();

  apiResponse(res, 200, products, 'Farmer products fetched');
});
