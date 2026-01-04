import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
    host: true, // чтобы был доступ не только с localhost

    // какие хосты могут ходить на dev-сервер
    allowedHosts: [
      'localhost',
      '127.0.0.1',
      '6d57e4554497.ngrok-free.app', // твой текущий ngrok-домен
      '.ngrok-free.app', // на будущее, для новых ngrok-доменов
    ],

    // ГЛАВНОЕ: прокси всех запросов /api на backend
    proxy: {
      '/api': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
    },
  },
});
