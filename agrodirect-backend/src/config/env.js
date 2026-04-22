/**
 * Environment Configuration
 * Centralizes all environment variable access with validation.
 * Fails fast at startup if required variables are missing.
 */

const dotenv = require('dotenv');
const path = require('path');

// Load .env file from project root
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

/**
 * Required environment variables — server will refuse to start without these.
 */
const REQUIRED_VARS = [
  'MONGODB_URI',
  'JWT_SECRET',
];

/**
 * Validates that all required environment variables are present.
 * Logs warnings for recommended (but optional) variables.
 */
const validateEnv = () => {
  const missing = REQUIRED_VARS.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    console.error('❌ Missing required environment variables:');
    missing.forEach((key) => console.error(`   → ${key}`));
    console.error('\n   Copy .env.example to .env and fill in the values.');
    process.exit(1);
  }

  // Warn about recommended optional vars
  const recommended = ['GEMINI_API_KEY', 'RAZORPAY_KEY_ID', 'SMTP_HOST'];
  const missingRecommended = recommended.filter((key) => !process.env[key]);
  if (missingRecommended.length > 0) {
    console.warn('⚠️  Missing recommended environment variables (some features will be disabled):');
    missingRecommended.forEach((key) => console.warn(`   → ${key}`));
  }
};

/**
 * Exported configuration object — single source of truth.
 */
const config = {
  // Server
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: parseInt(process.env.PORT, 10) || 5000,

  // Database
  MONGODB_URI: process.env.MONGODB_URI,

  // JWT
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRE: process.env.JWT_EXPIRE || '24h',
  JWT_COOKIE_EXPIRE: parseInt(process.env.JWT_COOKIE_EXPIRE, 10) || 24,

  // CORS
  CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:3000',

  // Razorpay
  RAZORPAY_KEY_ID: process.env.RAZORPAY_KEY_ID,
  RAZORPAY_KEY_SECRET: process.env.RAZORPAY_KEY_SECRET,

  // Gemini AI
  GEMINI_API_KEY: process.env.GEMINI_API_KEY,

  // Email
  SMTP_HOST: process.env.SMTP_HOST,
  SMTP_PORT: parseInt(process.env.SMTP_PORT, 10) || 587,
  SMTP_USER: process.env.SMTP_USER,
  SMTP_PASS: process.env.SMTP_PASS,
  FROM_EMAIL: process.env.FROM_EMAIL || 'noreply@agrodirect.ai',
  FROM_NAME: process.env.FROM_NAME || 'AgroDirect AI',

  // File Uploads
  MAX_FILE_SIZE: parseInt(process.env.MAX_FILE_SIZE, 10) || 5 * 1024 * 1024, // 5MB
  UPLOAD_PATH: process.env.UPLOAD_PATH || './uploads',
};

module.exports = { config, validateEnv };
