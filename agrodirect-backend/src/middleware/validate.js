/**
 * Validation Middleware
 * Wraps express-validator to provide clean validation error responses.
 */

const { validationResult } = require('express-validator');

/**
 * Checks for validation errors and returns 400 if any found.
 * Use after express-validator check chains.
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const extractedErrors = errors.array().map((err) => ({
      field: err.path,
      message: err.msg,
    }));

    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: extractedErrors,
    });
  }

  next();
};

module.exports = { validate };
