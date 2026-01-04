// src/config/env.ts
import dotenv from 'dotenv';

dotenv.config();

export const ENV = {
  PORT: Number(process.env.PORT) || 4000,

  MONGODB_URI:
    process.env.MONGODB_URI || 'mongodb://localhost:27017/gym-trainer',

  BOT_TOKEN: process.env.BOT_TOKEN || '',

  API_BASE_URL: process.env.API_BASE_URL || 'http://localhost:4000/api',

  WEBAPP_URL: process.env.WEBAPP_URL || 'http://localhost:5173',
};

// Удобные именованные экспорты
export const PORT = ENV.PORT;
export const MONGODB_URI = ENV.MONGODB_URI;
export const BOT_TOKEN = ENV.BOT_TOKEN;
export const API_BASE_URL = ENV.API_BASE_URL;
export const WEBAPP_URL = ENV.WEBAPP_URL;
