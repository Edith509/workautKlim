// src/bot/bot.ts
import { Telegraf } from 'telegraf';
import axios from 'axios';
import { BOT_TOKEN, API_BASE_URL, WEBAPP_URL } from '../config/env';

export function initBot() {
  if (!BOT_TOKEN) {
    console.warn('⚠️ BOT_TOKEN пустой, бот не будет запущен');
    return;
  }

  const bot = new Telegraf(BOT_TOKEN);

  bot.start(async (ctx) => {
    const from = ctx.from;

    try {
      // 1) сохраняем / обновляем пользователя в нашей БД
      await axios.post(`${API_BASE_URL}/telegram/sync-user`, {
        telegramId: from.id,
        username: from.username,
        firstName: from.first_name,
        lastName: from.last_name,
      });

      const text =
        'Привет! Ты зарегистрирован у тренера 👋\n' +
        'Скоро здесь откроется мини-приложение с твоими тренировками.';

      // 2) кнопка «Открыть мои тренировки» (мини-апп)
      if (WEBAPP_URL) {
        await ctx.reply(text, {
          reply_markup: {
            inline_keyboard: [
              [
                {
                  text: 'Открыть мои тренировки',
                  web_app: { url: WEBAPP_URL },
                },
              ],
            ],
          },
        });
      } else {
        await ctx.reply(text);
      }
    } catch (err) {
      console.error('sync user error', err);
      await ctx.reply('Ошибка сервера, попробуй позже 🙏');
    }
  });

  bot.launch();
  console.log('🤖 Telegram bot started');

  process.once('SIGINT', () => bot.stop('SIGINT'));
  process.once('SIGTERM', () => bot.stop('SIGTERM'));
}
