// src/routes/training.admin.routes.ts
import { Router, Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { upload } from '../config/multer';
import {
  adminListTrainingsHandler,
  adminCreateTrainingHandler,
  adminUpdateTrainingHandler,
  adminDeleteTrainingHandler,
} from '../controllers/training.controller';

import { authMiddleware, requireRole } from '../middlewares/auth';

const router = Router();

// Protect all admin routes: only TRAINER or ADMIN
router.use((req, res, next) => authMiddleware(req as any, res, next));
router.use(requireRole('TRAINER', 'ADMIN'));

// GET /api/admin/trainings
router.get('/', adminListTrainingsHandler);

// GET /api/admin/trainings/download/:filename - скачивание файла плана
router.get('/download/:filename', (req: Request, res: Response) => {
  try {
    const filename = req.params.filename;
    // Защита от path traversal атак
    if (filename.includes('..') || filename.includes('/')) {
      return res.status(400).json({ message: 'Invalid filename' });
    }

    let filepath = path.join(__dirname, '../../uploads', filename);
    
    // Проверяем, существует ли файл
    if (!fs.existsSync(filepath)) {
      // Попробуем найти файл по части названия (например, по timestamp внутри имени),
      // это помогает, если имя файла содержит non-ASCII символы и клиент прислал иное кодирование.
      const dir = path.join(__dirname, '../../uploads');
      const files = fs.readdirSync(dir);
      console.log('download: requested filename param ->', filename);
      console.log('download: uploads dir files ->', files);

      // Попытка выделить длинную последовательность цифр (timestamp)
      const m = filename.match(/(\d{8,})/);
      const digits = m ? m[1] : null;
      console.log('download: digits found ->', digits);

      let match: string | undefined;
      if (digits) {
        match = files.find((f) => f.includes(digits));
        console.log('download: found by digits ->', match);
      }

      // Если не нашли по цифрам — попробуем простое точное вхождение
      if (!match) {
        match = files.find((f) => f === filename || f.includes(filename));
        console.log('download: found by direct match ->', match);
      }

      if (!match) {
        console.log('download: no match -> returning 404');
        return res.status(404).json({ message: 'File not found' });
      }

      filepath = path.join(dir, match);
      console.log('download: resolved filepath ->', filepath);
    }

    // Отправляем файл
    res.download(filepath);
  } catch (err) {
    console.error('Download file error', err);
    return res.status(500).json({ message: 'Internal server error' });
  }
});

// POST /api/admin/trainings (with file upload)
router.post('/', upload.single('planFile'), adminCreateTrainingHandler);

// PATCH /api/admin/trainings/:id
router.patch('/:id', adminUpdateTrainingHandler);

// DELETE /api/admin/trainings/:id
router.delete('/:id', adminDeleteTrainingHandler);

export default router;
