"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WEBAPP_URL = exports.API_BASE_URL = exports.BOT_TOKEN = exports.MONGODB_URI = exports.PORT = exports.ENV = void 0;
// src/config/env.ts
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
exports.ENV = {
    PORT: Number(process.env.PORT) || 4000,
    MONGODB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/gym-trainer',
    BOT_TOKEN: process.env.BOT_TOKEN || '',
    API_BASE_URL: process.env.API_BASE_URL || 'http://localhost:4000/api',
    WEBAPP_URL: process.env.WEBAPP_URL || 'http://localhost:5173',
};
// Удобные именованные экспорты
exports.PORT = exports.ENV.PORT;
exports.MONGODB_URI = exports.ENV.MONGODB_URI;
exports.BOT_TOKEN = exports.ENV.BOT_TOKEN;
exports.API_BASE_URL = exports.ENV.API_BASE_URL;
exports.WEBAPP_URL = exports.ENV.WEBAPP_URL;
