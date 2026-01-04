// src/controllers/user.controller.ts
import { Request, Response } from 'express';
import { upsertTelegramUser } from '../services/user.service';
import { UserAttrs } from '../modules/user.types';

// POST /api/telegram/sync-user
export async function syncTelegramUserHandler(req: Request, res: Response) {
  try {
    const body = req.body as Partial<UserAttrs>;

    if (typeof body.telegramId !== 'number') {
      return res
        .status(400)
        .json({ message: 'telegramId (number) обязателен' });
    }

    const user = await upsertTelegramUser({
      telegramId: body.telegramId,
      username: body.username,
      firstName: body.firstName,
      lastName: body.lastName,
      role: body.role,
    });

    return res.json(user);
  } catch (err) {
    console.error('syncTelegramUserHandler error', err);
    return res.status(500).json({ message: 'Internal server error' });
  }
}
