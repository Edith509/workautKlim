import { Router } from 'express';
import { syncTelegramUserHandler } from '../controllers/user.controller';

const router = Router();

router.post('/sync-user', syncTelegramUserHandler);

export default router;
