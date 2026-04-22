/**
 * Waitlist Routes
 * /api/waitlist/*
 */

const express = require('express');
const router = express.Router();
const {
  joinWaitlist, submitContact, getWaitlistEntries,
} = require('../controllers/waitlistController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { validate } = require('../middleware/validate');
const validators = require('../utils/validators');

// Public routes (frontend forms)
router.post('/join', validators.joinWaitlist, validate, joinWaitlist);
router.post('/contact', validators.contact, validate, submitContact);

// Admin route
router.get('/entries', protect, authorize('admin'), getWaitlistEntries);

module.exports = router;
