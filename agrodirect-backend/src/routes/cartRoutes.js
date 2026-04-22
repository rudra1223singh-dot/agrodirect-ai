/**
 * Cart Routes
 * /api/cart/*
 */

const express = require('express');
const router = express.Router();
const {
  getCart, addToCart, updateCart, removeFromCart, clearCart,
} = require('../controllers/cartController');
const { protect } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validate');
const validators = require('../utils/validators');

// All cart routes require authentication
router.use(protect);

router.get('/', getCart);
router.post('/add', validators.addToCart, validate, addToCart);
router.put('/update', updateCart);
router.delete('/remove/:productId', removeFromCart);
router.delete('/clear', clearCart);

module.exports = router;
