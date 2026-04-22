/**
 * Server Entry Point
 * Validates environment, connects to MongoDB, and starts Express server.
 */

const { config, validateEnv } = require('./config/env');

// Validate environment variables before anything else
validateEnv();

const app = require('./app');
const connectDB = require('./config/db');

const startServer = async () => {
  try {
    // Connect to MongoDB
    await connectDB();

    // Start Express server
    const server = app.listen(config.PORT, () => {
      console.log('\n╔══════════════════════════════════════════════╗');
      console.log('║      🌿 AgroDirect AI Backend Server 🌿      ║');
      console.log('╠══════════════════════════════════════════════╣');
      console.log(`║  Mode:    ${config.NODE_ENV.padEnd(34)}║`);
      console.log(`║  Port:    ${String(config.PORT).padEnd(34)}║`);
      console.log(`║  API:     http://localhost:${config.PORT}/api${' '.repeat(11)}║`);
      console.log(`║  Health:  http://localhost:${config.PORT}/api/health${' '.repeat(4)}║`);
      if (config.NODE_ENV === 'development') {
        console.log(`║  Docs:    http://localhost:${config.PORT}/api/docs${' '.repeat(6)}║`);
      }
      console.log('╚══════════════════════════════════════════════╝\n');
    });

    // Handle unhandled promise rejections
    process.on('unhandledRejection', (err) => {
      console.error(`❌ Unhandled Rejection: ${err.message}`);
      server.close(() => process.exit(1));
    });

    // Handle uncaught exceptions
    process.on('uncaughtException', (err) => {
      console.error(`❌ Uncaught Exception: ${err.message}`);
      server.close(() => process.exit(1));
    });

  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();
