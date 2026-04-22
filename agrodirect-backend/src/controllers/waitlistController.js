/**
 * Waitlist Controller
 * Handles waitlist signups and contact form submissions.
 */

const Waitlist = require('../models/Waitlist');
const Contact = require('../models/Contact');
const { asyncHandler, apiResponse } = require('../utils/helpers');

/**
 * POST /api/waitlist/join
 * Join the waitlist (from frontend form).
 */
exports.joinWaitlist = asyncHandler(async (req, res) => {
  const { fullName, email, role } = req.body;

  // Check duplicate
  const existing = await Waitlist.findOne({ email });
  if (existing) {
    return apiResponse(res, 200, existing, 'You are already on the waitlist!');
  }

  const entry = await Waitlist.create({ fullName, email, role: role || 'Consumer' });

  apiResponse(res, 201, entry, 'Successfully joined the waitlist!');
});

/**
 * POST /api/waitlist/contact
 * Submit a contact form.
 */
exports.submitContact = asyncHandler(async (req, res) => {
  const { name, email, subject, message } = req.body;

  const contact = await Contact.create({ name, email, subject, message });

  apiResponse(res, 201, contact, 'Message received. We will get back to you soon!');
});

/**
 * GET /api/waitlist/entries (admin)
 * Get all waitlist entries.
 */
exports.getWaitlistEntries = asyncHandler(async (req, res) => {
  const entries = await Waitlist.find().sort({ createdAt: -1 }).lean();

  apiResponse(res, 200, entries, 'Waitlist entries fetched');
});
