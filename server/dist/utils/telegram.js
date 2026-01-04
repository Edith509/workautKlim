"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyTelegramInitData = verifyTelegramInitData;
// src/utils/telegram.ts
const crypto_1 = __importDefault(require("crypto"));
/**
 * Проверяет telegram Web App initData согласно документации.
 * Возвращает распарсенный объект полей, если проверка успешна.
 * Бросает ошибку при некорректной подписи.
 */
function verifyTelegramInitData(initData, botToken) {
    // initData — строка вида "key1=value1&key2=value2..."
    const params = new URLSearchParams(initData);
    const hash = params.get('hash');
    if (!hash) {
        throw new Error('Missing hash in initData');
    }
    // Собираем data_check_string
    const data = [];
    for (const [k, v] of params.entries()) {
        if (k === 'hash')
            continue;
        data.push(`${k}=${v}`);
    }
    data.sort();
    const dataCheckString = data.join('\n');
    // Ключ — sha256(botToken)
    const secretKey = crypto_1.default.createHash('sha256').update(botToken).digest();
    const hmac = crypto_1.default.createHmac('sha256', secretKey).update(dataCheckString).digest('hex');
    if (hmac !== hash) {
        throw new Error('Invalid initData hash');
    }
    // Вернём объект с данными
    const result = {};
    for (const [k, v] of params.entries()) {
        result[k] = v;
    }
    return result;
}
