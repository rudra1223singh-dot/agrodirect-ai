/**
 * Cart Controller
 * Shopping cart management — add, update, remove, clear.
 */

const Cart = require('../models/Cart');
const Product = require('../models/Product');
const { asyncHandler, apiResponse } = require('../utils/helpers');

/**
 * GET /api/cart
 * Get user's cart with populated product details.
 */
exports.getCart = asyncHandler(async (req, res) => {
  let cart = await Cart.findOne({ userId: req.user.id })
    .populate('items.productId', 'name price unit image category farmerName isOrganic stock rating')
    .lean();

  if (!cart) {
    cart = { userId: req.user.id, items: [] };
  }

  // Calculate totals
  let subtotal = 0;
  const items = cart.items
    .filter((item) => item.productId) // filter out deleted products
    .map((item) => {
      const itemTotal = item.productId.price * item.quantity;
      subtotal += itemTotal;
      return {
        product: item.productId,
        quantity: item.quantity,
        itemTotal,
      };
    });

  apiResponse(res, 200, {
    items,
    itemCount: items.length,
    subtotal: Math.round(subtotal * 100) / 100,
  }, 'Cart fetched');
});

/**
 * POST /api/cart/add
 * Add product to cart (or increment quantity).
 */
exports.addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1 } = req.body;

  // Verify product exists and is in stock
  const product = await Product.findById(productId);
  if (!product || !product.isActive) {
    return apiResponse(res, 404, null, 'Product not found');
  }

  if (product.stock < quantity) {
    return apiResponse(res, 400, null, `Only ${product.stock} units available`);
  }

  let cart = await Cart.findOne({ userId: req.user.id });

  if (!cart) {
    cart = await Cart.create({
      userId: req.user.id,
      items: [{ productId, quantity }],
    });
  } else {
    const existingItem = cart.items.find(
      (item) => item.productId.toString() === productId
    );

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.items.push({ productId, quantity });
    }

    await cart.save();
  }

  apiResponse(res, 200, cart, 'Item added to cart');
});

/**
 * PUT /api/cart/update
 * Update item quantity in cart.
 */
exports.updateCart = asyncHandler(async (req, res) => {
  const { productId, quantity } = req.body;

  const cart = await Cart.findOne({ userId: req.user.id });
  if (!cart) return apiResponse(res, 404, null, 'Cart not found');

  const item = cart.items.find(
    (i) => i.productId.toString() === productId
  );

  if (!item) return apiResponse(res, 404, null, 'Item not in cart');

  // Verify stock
  const product = await Product.findById(productId);
  if (product && quantity > product.stock) {
    return apiResponse(res, 400, null, `Only ${product.stock} units available`);
  }

  if (quantity <= 0) {
    cart.items = cart.items.filter(
      (i) => i.productId.toString() !== productId
    );
  } else {
    item.quantity = quantity;
  }

  await cart.save();

  apiResponse(res, 200, cart, 'Cart updated');
});

/**
 * DELETE /api/cart/remove/:productId
 * Remove item from cart.
 */
exports.removeFromCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ userId: req.user.id });
  if (!cart) return apiResponse(res, 404, null, 'Cart not found');

  cart.items = cart.items.filter(
    (item) => item.productId.toString() !== req.params.productId
  );

  await cart.save();

  apiResponse(res, 200, cart, 'Item removed from cart');
});

/**
 * DELETE /api/cart/clear
 * Clear entire cart.
 */
exports.clearCart = asyncHandler(async (req, res) => {
  await Cart.findOneAndUpdate(
    { userId: req.user.id },
    { items: [] }
  );

  apiResponse(res, 200, null, 'Cart cleared');
});
