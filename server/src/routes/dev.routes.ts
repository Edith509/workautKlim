import { Router } from 'express';
import { BOT_TOKEN } from '../config/env';
import { generateTelegramInitData } from '../utils/dev';

const router = Router();

// Dev-only helper: generate initData signed with BOT_TOKEN for local testing
// Includes explicit CORS headers and OPTIONS handler to avoid preflight failures through tunnels
router.options('/initdata', (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  return res.sendStatus(204);
});

router.get('/initdata', (req, res) => {
  if (process.env.NODE_ENV === 'production') {
    return res.status(404).json({ message: 'Not found' });
  }

  if (!BOT_TOKEN) return res.status(500).json({ message: 'Server missing BOT_TOKEN' });

  const telegramId = req.query.telegramId || req.query.id || '123456';
  const username = req.query.username || 'devuser';
  const first_name = req.query.first_name || 'Dev';
  const last_name = req.query.last_name || 'User';

  const initData = generateTelegramInitData({
    id: String(telegramId),
    username: String(username),
    first_name: String(first_name),
    last_name: String(last_name),
  }, BOT_TOKEN);

  // make sure CORS headers are present when called from proxied public frontends
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');

  return res.json({ initData });
});

export default router;
