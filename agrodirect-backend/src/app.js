/**
 * Express Application Setup
 * Configures middleware, routes, and error handling.
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const { config } = require('./config/env');
const { errorHandler } = require('./middleware/errorMiddleware');
const { generalLimiter } = require('./middleware/rateLimiter');

// Import routes
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const farmerRoutes = require('./routes/farmerRoutes');
const cartRoutes = require('./routes/cartRoutes');
const orderRoutes = require('./routes/orderRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const adminRoutes = require('./routes/adminRoutes');
const aiRoutes = require('./routes/aiRoutes');
const deliveryRoutes = require('./routes/deliveryRoutes');
const waitlistRoutes = require('./routes/waitlistRoutes');

const app = express();

// ──── Security Middleware ────
app.use(helmet());
app.use(cors({
  origin: config.CORS_ORIGIN,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// ──── Body Parsers ────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ──── Logging ────
if (config.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// ──── Rate Limiting ────
app.use('/api/', generalLimiter);

// ──── Static Files (uploads) ────
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// ──── Swagger Docs ────
if (config.NODE_ENV === 'development') {
  const { swaggerUi, swaggerSpec } = require('./docs/swagger');
  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'AgroDirect AI — API Documentation',
  }));
}

// ──── Health Check ────
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: '🌿 AgroDirect AI API is running',
    environment: config.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

// ──── API Routes ────
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/farmers', farmerRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/delivery', deliveryRoutes);
app.use('/api/waitlist', waitlistRoutes);

// ──── 404 Handler ────
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
});

// ──── Global Error Handler ────
app.use(errorHandler);

module.exports = app;
