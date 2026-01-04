// src/modules/application/application.routes.ts
import { Router } from 'express';
import {
  createApplicationHandler,
  getMyApplicationHandler,
} from '../controllers/application.controller';

const router = Router();

// POST /api/applications
router.post('/', createApplicationHandler);

// GET /api/applications/my
router.get('/my', getMyApplicationHandler);

export default router;
