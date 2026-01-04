import { Router } from 'express';
import { verifyTelegramInitData } from '../utils/telegram';
import { BOT_TOKEN } from '../config/env';
import { upsertTelegramUser } from '../services/user.service';

const router = Router();

// POST /api/auth/telegram
router.post('/telegram', async (req, res) => {
  try {
    const { initData } = req.body;
    if (!initData) return res.status(400).json({ message: 'initData required' });

    const botToken = BOT_TOKEN;
    console.log('auth/telegram: BOT_TOKEN present?', Boolean(botToken));
    if (!botToken) return res.status(500).json({ message: 'Server missing BOT_TOKEN in env' });

    const data = verifyTelegramInitData(initData, botToken);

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
    if (!telegramId) return res.status(400).json({ message: 'Invalid telegram id' });

    // determine role from env lists
    const admins = (process.env.TELEGRAM_ADMINS || '').split(',').map((s) => Number(s.trim())).filter(Boolean);
    const trainers = (process.env.TELEGRAM_TRAINERS || '').split(',').map((s) => Number(s.trim())).filter(Boolean);
    let role: 'USER' | 'TRAINER' | 'ADMIN' = 'USER';
    if (admins.includes(telegramId)) role = 'ADMIN';
    else if (trainers.includes(telegramId)) role = 'TRAINER';

    const user = await upsertTelegramUser({
      telegramId,
      username: data['username'] || undefined,
      firstName: data['first_name'] || undefined,
      lastName: data['last_name'] || undefined,
      role,
    });

    console.log('auth/telegram: logged in', { id: user._id, telegramId: user.telegramId, role: user.role });

    // sign jwt
    const jwt = await import('jsonwebtoken');
    const secret = process.env.JWT_SECRET;
    console.log('auth/telegram: JWT_SECRET present?', Boolean(secret));
    if (!secret) return res.status(500).json({ message: 'Server missing JWT_SECRET' });

    const token = jwt.sign(
      { userId: user._id, telegramId: user.telegramId, role: user.role },
      secret,
      { expiresIn: '7d' },
    );

    return res.json({ ok: true, token, user });
  } catch (err: any) {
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
    if (!auth || !auth.startsWith('Bearer ')) return res.status(401).json({ message: 'Missing Authorization' });
    const token = auth.slice(7).trim();
    const secret = process.env.JWT_SECRET;
    if (!secret) return res.status(500).json({ message: 'Server missing JWT_SECRET' });
    const jwt = await import('jsonwebtoken');
    const decoded = jwt.verify(token, secret) as any;
    const { UserModel } = await import('../modules/user.model');
    const user = await UserModel.findById(decoded.userId).lean().exec();
    if (!user) return res.status(404).json({ message: 'User not found' });
    return res.json({ ok: true, user });
  } catch (err: any) {
    console.error('auth/me error', err);
    return res.status(401).json({ message: 'Invalid token' });
  }
});

export default router;
