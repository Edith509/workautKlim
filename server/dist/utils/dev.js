"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateTelegramInitData = generateTelegramInitData;
const crypto_1 = __importDefault(require("crypto"));
function sha256(buf) {
    return crypto_1.default.createHash('sha256').update(buf).digest();
}
function hmacSha256Hex(key, data) {
    return crypto_1.default.createHmac('sha256', key).update(data).digest('hex');
}
function generateTelegramInitData(params, botToken) {
    const id = String(params.id);
    const username = params.username || 'devuser';
    const first_name = params.first_name || 'Dev';
    const last_name = params.last_name || 'User';
    const auth_date = params.auth_date || Math.floor(Date.now() / 1000);
    const kv = [
        `id=${id}`,
        `username=${username}`,
        `first_name=${first_name}`,
        `last_name=${last_name}`,
        `auth_date=${auth_date}`,
    ];
    kv.sort();
    const dataCheckString = kv.join('\n');
    const secretKey = sha256(botToken);
    const hash = hmacSha256Hex(secretKey, dataCheckString);
    const all = { id, username, first_name, last_name, auth_date: String(auth_date), hash };
    const initData = Object.entries(all).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');
    return initData;
}
