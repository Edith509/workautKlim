// src/server.ts
import { connectDB } from './config/db';
import app from './app';
import { PORT } from './config/env';
import { initBot } from './bot/bot'; // 👈

async function start() {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`✅ Server running at http://localhost:${PORT}`);
    });

    initBot(); // 👈 запуск бота вместе с сервером
  } catch (err) {
    console.error('Server start error', err);
    process.exit(1);
  }
}

start();
