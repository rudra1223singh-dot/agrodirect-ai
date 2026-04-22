/**
 * Swagger / OpenAPI Documentation
 * Auto-generates API documentation from JSDoc annotations.
 */

const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'AgroDirect AI — API Documentation',
    version: '1.0.0',
    description: 'AI-Powered Farmer to Consumer Marketplace Backend API. Connects farmers directly to consumers with AI-driven demand forecasting, QR traceability, and secure payments.',
    contact: {
      name: 'AgroDirect AI Team',
      email: 'api@agrodirect.ai',
    },
    license: {
      name: 'MIT',
      url: 'https://opensource.org/licenses/MIT',
    },
  },
  servers: [
    {
      url: 'http://localhost:5000',
      description: 'Development Server',
    },
    {
      url: 'https://api.agrodirect.ai',
      description: 'Production Server',
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Enter your JWT token',
      },
    },
    schemas: {
      User: {
        type: 'object',
        properties: {
          name: { type: 'string', example: 'John Doe' },
          email: { type: 'string', format: 'email', example: 'john@example.com' },
          role: { type: 'string', enum: ['consumer', 'farmer', 'admin', 'delivery'] },
        },
      },
      Product: {
        type: 'object',
        properties: {
          name: { type: 'string', example: 'Organic Hass Avocados' },
          price: { type: 'number', example: 4.50 },
          unit: { type: 'string', example: 'pc' },
          category: { type: 'string', enum: ['Vegetables', 'Fruits', 'Organic', 'Dairy', 'Grains'] },
          farmerName: { type: 'string', example: 'Marvin McKinney' },
          rating: { type: 'number', example: 4.9 },
          isOrganic: { type: 'boolean', example: true },
        },
      },
      ApiResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean' },
          message: { type: 'string' },
          data: { type: 'object' },
          pagination: {
            type: 'object',
            properties: {
              page: { type: 'integer' },
              limit: { type: 'integer' },
              total: { type: 'integer' },
              pages: { type: 'integer' },
            },
          },
        },
      },
      Error: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          message: { type: 'string', example: 'Error message' },
        },
      },
    },
  },
  tags: [
    { name: 'Auth', description: 'Authentication & user management' },
    { name: 'Products', description: 'Product marketplace operations' },
    { name: 'Farmers', description: 'Farmer profiles & dashboard' },
    { name: 'Cart', description: 'Shopping cart management' },
    { name: 'Orders', description: 'Order lifecycle management' },
    { name: 'Payments', description: 'Payment processing (Razorpay)' },
    { name: 'Reviews', description: 'Product & farmer reviews' },
    { name: 'Admin', description: 'Admin dashboard & management' },
    { name: 'AI', description: 'AI-powered features' },
    { name: 'Delivery', description: 'Delivery tracking & management' },
    { name: 'Waitlist', description: 'Waitlist & contact forms' },
  ],
};

const options = {
  swaggerDefinition,
  apis: ['./src/routes/*.js'],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = { swaggerUi, swaggerSpec };
