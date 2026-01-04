// src/routes/index.ts
import { Router } from 'express';

// заявки
import applicationRouter from './application.routes';
import applicationAdminRouter from './application.admin.routes';

// тренировки
import trainingRouter from './training.routes';
import trainingAdminRouter from './training.admin.routes';

// телеграм-бот
import telegramRouter from './telegram.routes';
import authRoutes from './auth.routes';
import devRoutes from './dev.routes';

const router = Router();

// ======= health-check =======
router.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Gym Trainer API is running' });
});

//
// ======= Публичные роуты пользователя =======
//

// заявки пользователя  ->  /api/applications/*
router.use('/applications', applicationRouter);

// тренировки пользователя -> /api/trainings/*
router.use('/trainings', trainingRouter);
console.log('Routes: mounted /trainings');
// debug: перечислим маршруты внутри trainingRouter (method + path)
// (works for Express Router internals)
const trStack = (trainingRouter as any).stack || [];
console.log('training router stack length:', trStack.length);
for (const [i, layer] of trStack.entries()) {
  console.log('layer', i, Object.keys(layer));
  if (layer.route && layer.route.path) {
    const methods = Object.keys(layer.route.methods).join(',').toUpperCase();
    console.log(`training route: [${methods}] /trainings${layer.route.path}`);
  }
}

//
// ======= Админские роуты тренера =======
//

// заявки админ -> /api/admin/applications/*
router.use('/admin/applications', applicationAdminRouter);

// тренировки админ -> /api/admin/trainings/*
router.use('/admin/trainings', trainingAdminRouter);

//
// ======= Telegram API =======
//

// телеграм-бот -> /api/telegram/*
router.use('/telegram', telegramRouter);

router.use('/auth', authRoutes);

// Dev helpers (only mounted in non-production)
if (process.env.NODE_ENV !== 'production') {
  router.use('/dev', devRoutes);
}
// debug: перечислим все слои router-a (routes + subrouters)
const apiStack = (router as any).stack || [];
console.log('api router stack length:', apiStack.length);
for (const [i, layer] of apiStack.entries()) {
  if (layer.route && layer.route.path) {
    const methods = Object.keys(layer.route.methods).join(',').toUpperCase();
    console.log(`api route: [${methods}] ${layer.route.path}`);
  } else if (layer.name === 'router') {
    console.log('api subrouter layer', i, 'mountpath-like:', layer.regexp && layer.regexp.source);
  } else {
    console.log('api layer', i, Object.keys(layer));
  }
}

export default router;
