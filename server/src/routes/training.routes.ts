// src/routes/training.routes.ts
import { Router } from 'express';
import { getMyTrainingsHandler, getTrainingPlanHandler, getTrainingByIdHandler } from '../controllers/training.controller';

const router = Router();

// GET /api/trainings/my
router.get('/my', getMyTrainingsHandler);

// GET /api/trainings/:id/plan
router.get('/:id/plan', getTrainingPlanHandler);

// GET /api/trainings/:id
router.get('/:id', getTrainingByIdHandler);

export default router;
