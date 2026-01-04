"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.syncTelegramUserHandler = syncTelegramUserHandler;
const user_service_1 = require("../services/user.service");
// POST /api/telegram/sync-user
async function syncTelegramUserHandler(req, res) {
    try {
        const body = req.body;
        if (typeof body.telegramId !== 'number') {
            return res
                .status(400)
                .json({ message: 'telegramId (number) обязателен' });
        }
        const user = await (0, user_service_1.upsertTelegramUser)({
            telegramId: body.telegramId,
            username: body.username,
            firstName: body.firstName,
            lastName: body.lastName,
            role: body.role,
        });
        return res.json(user);
    }
    catch (err) {
        console.error('syncTelegramUserHandler error', err);
        return res.status(500).json({ message: 'Internal server error' });
    }
}
