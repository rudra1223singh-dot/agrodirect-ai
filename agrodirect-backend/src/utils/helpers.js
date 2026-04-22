/**
 * Utility Helpers
 * Reusable functions for pagination, responses, and async error handling.
 */

/**
 * Standardized API response.
 */
const apiResponse = (res, statusCode, data, message = 'Success', pagination = null) => {
  const response = {
    success: statusCode < 400,
    message,
    data,
  };

  if (pagination) {
    response.pagination = pagination;
  }

  return res.status(statusCode).json(response);
};

/**
 * Wraps async controller functions to avoid try/catch boilerplate.
 */
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

/**
 * Build pagination object from query params + total count.
 * @param {Object} query - { page, limit } from req.query
 * @param {Number} total - Total documents matching the query
 * @returns {{ skip, limit, pagination }}
 */
const buildPagination = (query, total) => {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(query.limit, 10) || 20));
  const skip = (page - 1) * limit;
  const pages = Math.ceil(total / limit);

  return {
    skip,
    limit,
    pagination: {
      page,
      limit,
      total,
      pages,
      hasNext: page < pages,
      hasPrev: page > 1,
    },
  };
};

/**
 * Build sort object from query string.
 * Usage: ?sort=-price,rating → { price: -1, rating: 1 }
 */
const buildSort = (sortString) => {
  if (!sortString) return { createdAt: -1 };

  const sortObj = {};
  sortString.split(',').forEach((field) => {
    if (field.startsWith('-')) {
      sortObj[field.substring(1)] = -1;
    } else {
      sortObj[field] = 1;
    }
  });

  return sortObj;
};

/**
 * Send JWT token in response with cookie.
 */
const sendTokenResponse = (user, statusCode, res, message = 'Success') => {
  const token = user.getSignedJwtToken();

  return res.status(statusCode).json({
    success: true,
    message,
    data: {
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
      },
    },
  });
};

module.exports = {
  apiResponse,
  asyncHandler,
  buildPagination,
  buildSort,
  sendTokenResponse,
};
