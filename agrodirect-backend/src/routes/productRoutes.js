/**
 * Product Routes
 * /api/products/*
 */

const express = require('express');
const router = express.Router();
const {
  getProducts, getProduct, createProduct, updateProduct,
  deleteProduct, getCategories, getProductsByFarmer,
} = require('../controllers/productController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { validate } = require('../middleware/validate');
const validators = require('../utils/validators');

// Public routes
router.get('/', getProducts);
router.get('/categories/list', getCategories);
router.get('/farmer/:farmerId', getProductsByFarmer);
router.get('/:id', validators.mongoId, validate, getProduct);

// Farmer protected routes
router.post('/', protect, authorize('farmer'), validators.createProduct, validate, createProduct);
router.put('/:id', protect, authorize('farmer'), validators.mongoId, validate, updateProduct);
router.delete('/:id', protect, authorize('farmer'), validators.mongoId, validate, deleteProduct);

module.exports = router;
