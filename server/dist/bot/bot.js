"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.initBot = initBot;
// src/bot/bot.ts
const telegraf_1 = require("telegraf");
const axios_1 = __importDefault(require("axios"));
const env_1 = require("../config/env");
function initBot() {
    if (!env_1.BOT_TOKEN) {
        console.warn('⚠️ BOT_TOKEN пустой, бот не будет запущен');
        return;
    }
    const bot = new telegraf_1.Telegraf(env_1.BOT_TOKEN);
    bot.start(async (ctx) => {
        const from = ctx.from;
        try {
            // 1) сохраняем / обновляем пользователя в нашей БД
            await axios_1.default.post(`${env_1.API_BASE_URL}/telegram/sync-user`, {
                telegramId: from.id,
                username: from.username,
                firstName: from.first_name,
                lastName: from.last_name,
            });
            const text = 'Привет! Ты зарегистрирован у тренера 👋\n' +
                'Скоро здесь откроется мини-приложение с твоими тренировками.';
            // 2) кнопка «Открыть мои тренировки» (мини-апп)
            if (env_1.WEBAPP_URL) {
                await ctx.reply(text, {
                    reply_markup: {
                        inline_keyboard: [
                            [
                                {
                                    text: 'Открыть мои тренировки',
                                    web_app: { url: env_1.WEBAPP_URL },
                                },
                            ],
                        ],
                    },
                });
            }
            else {
                await ctx.reply(text);
            }
        }
        catch (err) {
            console.error('sync user error', err);
            await ctx.reply('Ошибка сервера, попробуй позже 🙏');
        }
    });
    bot.launch();
    console.log('🤖 Telegram bot started');
    process.once('SIGINT', () => bot.stop('SIGINT'));
    process.once('SIGTERM', () => bot.stop('SIGTERM'));
}
