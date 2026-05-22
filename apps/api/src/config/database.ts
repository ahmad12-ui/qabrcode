import mongoose from 'mongoose';
import { env } from './env.js';
import { logger } from './logger.js';

let isConnected = false;

/**
 * Connect to MongoDB with retry logic and proper event handling.
 * Uses connection pooling optimized for production.
 */
export async function connectDatabase(): Promise<void> {
  if (isConnected) {
    logger.debug('Database already connected');
    return;
  }

  const options: mongoose.ConnectOptions = {
    // Connection pool settings
    maxPoolSize: env.NODE_ENV === 'production' ? 20 : 5,
    minPoolSize: 2,
    // Timeouts
    serverSelectionTimeoutMS: 10000,
    socketTimeoutMS: 45000,
    connectTimeoutMS: 10000,
    // Keep alive
    heartbeatFrequencyMS: 10000,
  };

  mongoose.connection.on('connected', () => {
    isConnected = true;
    logger.info('✅ MongoDB connected successfully');
  });

  mongoose.connection.on('error', (error) => {
    logger.error('❌ MongoDB connection error:', error);
  });

  mongoose.connection.on('disconnected', () => {
    isConnected = false;
    logger.warn('⚠️ MongoDB disconnected');
  });

  mongoose.connection.on('reconnected', () => {
    isConnected = true;
    logger.info('✅ MongoDB reconnected');
  });

  // Handle app termination
  process.on('SIGINT', async () => {
    await mongoose.connection.close();
    logger.info('MongoDB connection closed on app termination');
    process.exit(0);
  });

  try {
    await mongoose.connect(env.MONGO_URI, options);
  } catch (error) {
    logger.error('Failed to connect to MongoDB:', error);
    throw error;
  }
}

export async function disconnectDatabase(): Promise<void> {
  if (!isConnected) return;
  await mongoose.connection.close();
  isConnected = false;
}

export { mongoose };
