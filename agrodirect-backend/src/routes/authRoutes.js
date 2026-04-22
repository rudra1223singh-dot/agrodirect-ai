/**
 * Auth Routes
 * /api/auth/*
 */

const express = require('express');
const router = express.Router();
const {
  register, login, getMe, updateProfile,
  updatePassword, forgotPassword, resetPassword, logout,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validate');
const validators = require('../utils/validators');
const { authLimiter } = require('../middleware/rateLimiter');

router.post('/register', authLimiter, validators.register, validate, register);
router.post('/login', authLimiter, validators.login, validate, login);
router.get('/me', protect, getMe);
router.put('/update-profile', protect, updateProfile);
router.put('/update-password', protect, updatePassword);
router.post('/forgot-password', authLimiter, validators.forgotPassword, validate, forgotPassword);
router.put('/reset-password/:token', validators.resetPassword, validate, resetPassword);
router.post('/logout', protect, logout);

module.exports = router;
