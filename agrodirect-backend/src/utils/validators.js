/**
 * Input Validators
 * Express-validator chains for all API endpoints.
 */

const { body, param, query } = require('express-validator');

const validators = {
  // Auth
  register: [
    body('name').trim().notEmpty().withMessage('Name is required')
      .isLength({ max: 100 }).withMessage('Name cannot exceed 100 characters'),
    body('email').isEmail().withMessage('Please provide a valid email').normalizeEmail(),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
      .matches(/\d/).withMessage('Password must contain at least one number'),
    body('role').optional().isIn(['consumer', 'farmer']).withMessage('Invalid role'),
  ],

  login: [
    body('email').isEmail().withMessage('Please provide a valid email').normalizeEmail(),
    body('password').notEmpty().withMessage('Password is required'),
  ],

  forgotPassword: [
    body('email').isEmail().withMessage('Please provide a valid email').normalizeEmail(),
  ],

  resetPassword: [
    param('token').notEmpty().withMessage('Reset token is required'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  ],

  // Product
  createProduct: [
    body('name').trim().notEmpty().withMessage('Product name is required'),
    body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
    body('unit').isIn(['kg', 'g', 'L', 'ml', 'pc', 'dozen', 'bunch', '500g', '250g'])
      .withMessage('Invalid unit'),
    body('category').isIn(['Vegetables', 'Fruits', 'Organic', 'Dairy', 'Grains'])
      .withMessage('Invalid category'),
    body('stock').isInt({ min: 0 }).withMessage('Stock must be a non-negative integer'),
    body('image').notEmpty().withMessage('Product image is required'),
  ],

  // Cart
  addToCart: [
    body('productId').isMongoId().withMessage('Invalid product ID'),
    body('quantity').optional().isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
  ],

  // Order
  placeOrder: [
    body('shippingAddress.street').notEmpty().withMessage('Street is required'),
    body('shippingAddress.city').notEmpty().withMessage('City is required'),
    body('shippingAddress.state').notEmpty().withMessage('State is required'),
    body('shippingAddress.pincode').notEmpty().withMessage('Pincode is required'),
    body('shippingAddress.phone').notEmpty().withMessage('Phone is required'),
  ],

  // Review
  createReview: [
    body('targetType').isIn(['product', 'farmer', 'delivery']).withMessage('Invalid target type'),
    body('targetId').isMongoId().withMessage('Invalid target ID'),
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
    body('comment').optional().isLength({ max: 1000 }).withMessage('Comment too long'),
  ],

  // Waitlist
  joinWaitlist: [
    body('fullName').trim().notEmpty().withMessage('Full name is required'),
    body('email').isEmail().withMessage('Please provide a valid email').normalizeEmail(),
    body('role').optional()
      .isIn(['Consumer', 'Farmer', 'Investor', 'Delivery Partner'])
      .withMessage('Invalid role'),
  ],

  // Contact
  contact: [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Please provide a valid email'),
    body('message').trim().notEmpty().withMessage('Message is required')
      .isLength({ max: 5000 }).withMessage('Message too long'),
  ],

  // Mongo ID param
  mongoId: [
    param('id').isMongoId().withMessage('Invalid ID format'),
  ],
};

module.exports = validators;
