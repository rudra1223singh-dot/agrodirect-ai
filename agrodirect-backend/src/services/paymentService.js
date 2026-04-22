/**
 * Payment Service
 * Razorpay integration for Indian payments (UPI, cards, netbanking).
 * Structured for easy Stripe fallback for international payments.
 */

const crypto = require('crypto');
const { config } = require('../config/env');

let razorpayInstance = null;

/**
 * Initialize Razorpay SDK (lazy — only when keys are available).
 */
const getRazorpay = () => {
  if (!config.RAZORPAY_KEY_ID || !config.RAZORPAY_KEY_SECRET) {
    return null;
  }

  if (!razorpayInstance) {
    const Razorpay = require('razorpay');
    razorpayInstance = new Razorpay({
      key_id: config.RAZORPAY_KEY_ID,
      key_secret: config.RAZORPAY_KEY_SECRET,
    });
  }

  return razorpayInstance;
};

/**
 * Create a Razorpay order for payment.
 * @param {Number} amount - Amount in INR (will be converted to paise)
 * @param {String} receipt - Order receipt/reference
 * @returns {Object} Razorpay order object
 */
const createRazorpayOrder = async (amount, receipt) => {
  const razorpay = getRazorpay();

  if (!razorpay) {
    throw new Error('Payment gateway not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.');
  }

  const options = {
    amount: Math.round(amount * 100), // Convert to paise
    currency: 'INR',
    receipt,
    payment_capture: 1, // Auto-capture
    notes: {
      platform: 'AgroDirect AI',
    },
  };

  const order = await razorpay.orders.create(options);
  return order;
};

/**
 * Verify Razorpay payment signature (HMAC SHA256).
 * @param {String} razorpayOrderId
 * @param {String} razorpayPaymentId
 * @param {String} razorpaySignature
 * @returns {Boolean} Whether the payment is authentic
 */
const verifyRazorpayPayment = (razorpayOrderId, razorpayPaymentId, razorpaySignature) => {
  const generatedSignature = crypto
    .createHmac('sha256', config.RAZORPAY_KEY_SECRET)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest('hex');

  return generatedSignature === razorpaySignature;
};

/**
 * Fetch payment details from Razorpay.
 */
const fetchPaymentDetails = async (paymentId) => {
  const razorpay = getRazorpay();
  if (!razorpay) return null;

  return razorpay.payments.fetch(paymentId);
};

/**
 * Initiate refund via Razorpay.
 */
const initiateRefund = async (paymentId, amount) => {
  const razorpay = getRazorpay();
  if (!razorpay) throw new Error('Payment gateway not configured.');

  return razorpay.payments.refund(paymentId, {
    amount: Math.round(amount * 100),
    notes: { reason: 'Customer requested refund' },
  });
};

module.exports = {
  createRazorpayOrder,
  verifyRazorpayPayment,
  fetchPaymentDetails,
  initiateRefund,
};
