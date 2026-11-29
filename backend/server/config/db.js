import mongoose from 'mongoose';
import { env } from './env.js';

let connectionPromise;

export const connectDB = async () => {
  if (mongoose.connection.readyState === 1) return true;

  if (!connectionPromise) {
    connectionPromise = mongoose.connect(env.mongoUri)
      .then(() => {
        console.log('MongoDB connected successfully');
        return true;
      })
      .catch((error) => {
        console.error('MongoDB connection failed:', error.message);
        return false;
      })
      .finally(() => {
        connectionPromise = null;
      });
  }

  return connectionPromise;
};
