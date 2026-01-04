// src/modules/application/application.admin.routes.ts
import { Router } from 'express';
import {
  adminListApplicationsHandler,
  adminUpdateApplicationStatusHandler,
} from '../controllers/application.controller';

import { authMiddleware, requireRole } from '../middlewares/auth';

const router = Router();

// protect admin routes
router.use((req, res, next) => authMiddleware(req as any, res, next));
router.use(requireRole('TRAINER', 'ADMIN'));

// GET /api/admin/applications
router.get('/', adminListApplicationsHandler);

// PATCH /api/admin/applications/:id/status
router.patch('/:id/status', adminUpdateApplicationStatusHandler);

export default router;
