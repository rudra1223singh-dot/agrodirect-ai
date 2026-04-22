/**
 * Notification Service
 * Email notifications via Nodemailer. SMS stubs ready for Twilio.
 */

const nodemailer = require('nodemailer');
const { config } = require('../config/env');

let transporter = null;

const getTransporter = () => {
  if (!config.SMTP_HOST || !config.SMTP_USER) return null;

  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: config.SMTP_HOST,
      port: config.SMTP_PORT,
      secure: config.SMTP_PORT === 465,
      auth: {
        user: config.SMTP_USER,
        pass: config.SMTP_PASS,
      },
    });
  }
  return transporter;
};

/**
 * Send email notification.
 */
const sendEmail = async ({ to, subject, html, text }) => {
  const transport = getTransporter();
  if (!transport) {
    console.warn('⚠️  Email not configured — skipping notification');
    return null;
  }

  try {
    const info = await transport.sendMail({
      from: `"${config.FROM_NAME}" <${config.FROM_EMAIL}>`,
      to,
      subject,
      html,
      text,
    });

    console.log(`📧 Email sent: ${info.messageId}`);
    return info;
  } catch (error) {
    console.error('Email error:', error.message);
    return null;
  }
};

/**
 * Send password reset email.
 */
const sendPasswordResetEmail = async (email, resetUrl) => {
  return sendEmail({
    to: email,
    subject: 'AgroDirect AI — Password Reset',
    html: `
      <div style="font-family: 'Inter', sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #059669; padding: 24px; text-align: center; border-radius: 12px 12px 0 0;">
          <h1 style="color: white; margin: 0;">🌿 AgroDirect AI</h1>
        </div>
        <div style="padding: 32px; background: #f5f5f4;">
          <h2>Password Reset Request</h2>
          <p>You requested a password reset. Click the button below to reset your password:</p>
          <a href="${resetUrl}" style="display: inline-block; background: #059669; color: white; padding: 14px 32px; border-radius: 9999px; text-decoration: none; font-weight: 600; margin: 16px 0;">
            Reset Password
          </a>
          <p style="color: #71717a; font-size: 14px;">This link expires in 30 minutes. If you didn't request this, ignore this email.</p>
        </div>
      </div>
    `,
    text: `Reset your password: ${resetUrl}`,
  });
};

/**
 * Send order confirmation email.
 */
const sendOrderConfirmation = async (email, order) => {
  return sendEmail({
    to: email,
    subject: `AgroDirect AI — Order Confirmed #${order.orderNumber}`,
    html: `
      <div style="font-family: 'Inter', sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #059669; padding: 24px; text-align: center; border-radius: 12px 12px 0 0;">
          <h1 style="color: white; margin: 0;">🌿 Order Confirmed!</h1>
        </div>
        <div style="padding: 32px; background: #f5f5f4;">
          <h2>Order #${order.orderNumber}</h2>
          <p>Thank you for your order! Your fresh produce is being prepared.</p>
          <p><strong>Total:</strong> ₹${order.totalAmount}</p>
          <p><strong>Items:</strong> ${order.items.length} products</p>
          <p><strong>Estimated Delivery:</strong> ${order.estimatedDelivery ? new Date(order.estimatedDelivery).toLocaleDateString() : '2-3 days'}</p>
        </div>
      </div>
    `,
    text: `Order #${order.orderNumber} confirmed. Total: ₹${order.totalAmount}`,
  });
};

/**
 * SMS notification stub — ready for Twilio integration.
 */
const sendSMS = async (phone, message) => {
  // TODO: Integrate Twilio
  console.log(`📱 SMS stub → ${phone}: ${message}`);
  return { success: true, provider: 'stub' };
};

module.exports = {
  sendEmail,
  sendPasswordResetEmail,
  sendOrderConfirmation,
  sendSMS,
};
