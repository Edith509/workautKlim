"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const telegram_1 = require("../utils/telegram");
const env_1 = require("../config/env");
const user_service_1 = require("../services/user.service");
const router = (0, express_1.Router)();
// POST /api/auth/telegram
router.post('/telegram', async (req, res) => {
    try {
        const { initData } = req.body;
        if (!initData)
            return res.status(400).json({ message: 'initData required' });
        const botToken = env_1.BOT_TOKEN;
        console.log('auth/telegram: BOT_TOKEN present?', Boolean(botToken));
        if (!botToken)
            return res.status(500).json({ message: 'Server missing BOT_TOKEN in env' });
        const data = (0, telegram_1.verifyTelegramInitData)(initData, botToken);
        // Dev-friendly logging: show non-sensitive parsed fields when in dev
        if (process.env.NODE_ENV !== 'production') {
            console.log('auth/telegram: parsed initData (dev):', {
                id: data['id'],
                username: data['username'],
                first_name: data['first_name'],
                last_name: data['last_name'],
                auth_date: data['auth_date'],
            });
        }
        // Telegram provides fields like id, first_name, last_name, username
        const telegramId = Number(data['id']);
        if (!telegramId)
            return res.status(400).json({ message: 'Invalid telegram id' });
        // determine role from env lists
        const admins = (process.env.TELEGRAM_ADMINS || '').split(',').map((s) => Number(s.trim())).filter(Boolean);
        const trainers = (process.env.TELEGRAM_TRAINERS || '').split(',').map((s) => Number(s.trim())).filter(Boolean);
        let role = 'USER';
        if (admins.includes(telegramId))
            role = 'ADMIN';
        else if (trainers.includes(telegramId))
            role = 'TRAINER';
        const user = await (0, user_service_1.upsertTelegramUser)({
            telegramId,
            username: data['username'] || undefined,
            firstName: data['first_name'] || undefined,
            lastName: data['last_name'] || undefined,
            role,
        });
        console.log('auth/telegram: logged in', { id: user._id, telegramId: user.telegramId, role: user.role });
        // sign jwt
        const jwt = await Promise.resolve().then(() => __importStar(require('jsonwebtoken')));
        const secret = process.env.JWT_SECRET;
        console.log('auth/telegram: JWT_SECRET present?', Boolean(secret));
        if (!secret)
            return res.status(500).json({ message: 'Server missing JWT_SECRET' });
        const token = jwt.sign({ userId: user._id, telegramId: user.telegramId, role: user.role }, secret, { expiresIn: '7d' });
        return res.json({ ok: true, token, user });
    }
    catch (err) {
        console.error('auth/telegram error', err);
        const msg = err?.message || 'Invalid initData';
        if (msg === 'Invalid initData hash' && process.env.NODE_ENV !== 'production') {
            return res.status(400).json({ message: msg, hint: 'Possibly opened outside Telegram or BOT_TOKEN mismatch. In dev you can GET /api/dev/initdata to generate a valid initData.' });
        }
        return res.status(400).json({ message: msg });
    }
});
// GET /api/auth/me
router.get('/me', async (req, res) => {
    try {
        // parse bearer
        const auth = req.header('Authorization') || req.header('authorization');
        if (!auth || !auth.startsWith('Bearer '))
            return res.status(401).json({ message: 'Missing Authorization' });
        const token = auth.slice(7).trim();
        const secret = process.env.JWT_SECRET;
        if (!secret)
            return res.status(500).json({ message: 'Server missing JWT_SECRET' });
        const jwt = await Promise.resolve().then(() => __importStar(require('jsonwebtoken')));
        const decoded = jwt.verify(token, secret);
        const { UserModel } = await Promise.resolve().then(() => __importStar(require('../modules/user.model')));
        const user = await UserModel.findById(decoded.userId).lean().exec();
        if (!user)
            return res.status(404).json({ message: 'User not found' });
        return res.json({ ok: true, user });
    }
    catch (err) {
        console.error('auth/me error', err);
        return res.status(401).json({ message: 'Invalid token' });
    }
});
exports.default = router;
