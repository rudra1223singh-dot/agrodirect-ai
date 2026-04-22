/**
 * Auth Controller
 * Handles registration, login, password management, and user profile.
 */

const crypto = require('crypto');
const User = require('../models/User');
const Farmer = require('../models/Farmer');
const { asyncHandler, sendTokenResponse, apiResponse } = require('../utils/helpers');
const { sendPasswordResetEmail } = require('../services/notificationService');

/**
 * POST /api/auth/register
 * Register a new user (consumer or farmer).
 */
exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, phone, role } = req.body;

  // Create user
  const user = await User.create({
    name,
    email,
    password,
    phone,
    role: role || 'consumer',
  });

  // If farmer, create farmer profile
  if (role === 'farmer') {
    await Farmer.create({
      userId: user._id,
      farmName: req.body.farmName || `${name}'s Farm`,
      location: req.body.location || '',
    });
  }

  sendTokenResponse(user, 201, res, 'Registration successful');
});

/**
 * POST /api/auth/login
 * Authenticate user and return JWT.
 */
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Find user with password field
  const user = await User.findOne({ email }).select('+password');

  if (!user) {
    return apiResponse(res, 401, null, 'Invalid email or password');
  }

  if (!user.isActive) {
    return apiResponse(res, 401, null, 'Account deactivated. Contact support.');
  }

  // Check password
  const isMatch = await user.matchPassword(password);
  if (!isMatch) {
    return apiResponse(res, 401, null, 'Invalid email or password');
  }

  // Update last login
  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  sendTokenResponse(user, 200, res, 'Login successful');
});

/**
 * GET /api/auth/me
 * Get current logged-in user profile.
 */
exports.getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);

  let farmerProfile = null;
  if (user.role === 'farmer') {
    farmerProfile = await Farmer.findOne({ userId: user._id });
  }

  apiResponse(res, 200, { user, farmerProfile }, 'Profile fetched');
});

/**
 * PUT /api/auth/update-profile
 * Update user profile details.
 */
exports.updateProfile = asyncHandler(async (req, res) => {
  const allowedFields = ['name', 'phone', 'avatar', 'address'];
  const updates = {};

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  });

  const user = await User.findByIdAndUpdate(req.user.id, updates, {
    new: true,
    runValidators: true,
  });

  apiResponse(res, 200, user, 'Profile updated');
});

/**
 * PUT /api/auth/update-password
 * Change password (requires current password).
 */
exports.updatePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user.id).select('+password');

  const isMatch = await user.matchPassword(currentPassword);
  if (!isMatch) {
    return apiResponse(res, 401, null, 'Current password is incorrect');
  }

  user.password = newPassword;
  await user.save();

  sendTokenResponse(user, 200, res, 'Password updated');
});

/**
 * POST /api/auth/forgot-password
 * Generate reset token and send email.
 */
exports.forgotPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email });

  if (!user) {
    // Don't reveal if email exists
    return apiResponse(res, 200, null, 'If that email is registered, a reset link has been sent.');
  }

  const resetToken = user.getResetPasswordToken();
  await user.save({ validateBeforeSave: false });

  const resetUrl = `${req.protocol}://${req.get('host')}/api/auth/reset-password/${resetToken}`;

  await sendPasswordResetEmail(user.email, resetUrl);

  apiResponse(res, 200, null, 'If that email is registered, a reset link has been sent.');
});

/**
 * PUT /api/auth/reset-password/:token
 * Reset password using token.
 */
exports.resetPassword = asyncHandler(async (req, res) => {
  const resetPasswordToken = crypto
    .createHash('sha256')
    .update(req.params.token)
    .digest('hex');

  const user = await User.findOne({
    resetPasswordToken,
    resetPasswordExpire: { $gt: Date.now() },
  });

  if (!user) {
    return apiResponse(res, 400, null, 'Invalid or expired reset token');
  }

  user.password = req.body.password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();

  sendTokenResponse(user, 200, res, 'Password reset successful');
});

/**
 * POST /api/auth/logout
 * Logout (client-side token removal — server acknowledgement).
 */
exports.logout = asyncHandler(async (req, res) => {
  apiResponse(res, 200, null, 'Logged out successfully');
});
