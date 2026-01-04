"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.upsertTelegramUser = upsertTelegramUser;
// src/services/user.service.ts
const user_model_1 = require("../modules/user.model");
/**
 * Создаём или обновляем пользователя по telegramId.
 * Если пользователь уже есть — обновляем username / firstName / lastName.
 * Если нет — создаём с ролью USER.
 */
async function upsertTelegramUser(attrs) {
    const { telegramId, username, firstName, lastName, role } = attrs;
    const user = await user_model_1.UserModel.findOneAndUpdate({ telegramId }, {
        $set: {
            username,
            firstName,
            lastName,
        },
        $setOnInsert: {
            role: role || 'USER',
        },
    }, {
        new: true,
        upsert: true,
    }).exec();
    return user.toObject();
}
