/**
 * MongoDB Database Connection
 * Connects to MongoDB Atlas with retry logic and connection event handling.
 * Automatically falls back to in-memory DB if a placeholder URI is detected.
 */

const mongoose = require('mongoose');
const { config } = require('./env');

const MAX_RETRIES = 5;
const RETRY_DELAY_MS = 5000;

/**
 * Connect to MongoDB with automatic retry on failure.
 * Uses connection pooling for production performance.
 */
const connectDB = async () => {
  let retries = 0;
  let uri = config.MONGODB_URI;

  const options = {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
    family: 4, // Use IPv4
  };

  // Check if user is using the placeholder URI from .env.example
  if (!uri || uri.includes('placeholder')) {
    console.log('⚠️  Using in-memory MongoDB fallback because MONGODB_URI is a placeholder');
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongod = await MongoMemoryServer.create();
      uri = mongod.getUri();
      console.log('✅ In-memory MongoDB instance started.');
    } catch (err) {
      console.error('❌ Failed to start in-memory MongoDB fallback:', err);
      process.exit(1);
    }
  }

  while (retries < MAX_RETRIES) {
    try {
      const conn = await mongoose.connect(uri, options);

      console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
      console.log(`   Database: ${conn.connection.name}`);

      // Connection event handlers
      mongoose.connection.on('error', (err) => {
        console.error(`❌ MongoDB connection error: ${err.message}`);
      });

      mongoose.connection.on('disconnected', () => {
        console.warn('⚠️  MongoDB disconnected. Attempting reconnection...');
      });

      mongoose.connection.on('reconnected', () => {
        console.log('✅ MongoDB reconnected');
      });

      // Graceful shutdown
      process.on('SIGINT', async () => {
        await mongoose.connection.close();
        console.log('🔌 MongoDB connection closed through app termination');
        process.exit(0);
      });

      return conn;
    } catch (error) {
      retries += 1;
      console.error(
        `❌ MongoDB connection attempt ${retries}/${MAX_RETRIES} failed: ${error.message}`
      );

      if (retries >= MAX_RETRIES) {
        console.error('💀 Max retries reached. Exiting...');
        process.exit(1);
      }

      console.log(`⏳ Retrying in ${RETRY_DELAY_MS / 1000}s...`);
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
    }
  }
};

module.exports = connectDB;
