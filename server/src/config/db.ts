// src/config/db.ts
import mongoose from 'mongoose';
import { ENV } from './env';

export async function connectDB() {
  try {
    await mongoose.connect(ENV.MONGODB_URI);
    console.log('✅ Connected to MongoDB');
  } catch (err) {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
  }
}
