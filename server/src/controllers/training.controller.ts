// src/controllers/training.controller.ts
import { Request, Response } from 'express';
import {
  getMyTrainings,
  adminListTrainings,
  adminCreateTraining,
  adminUpdateTraining,
  adminDeleteTraining,
} from '../services/training.service';

type TrainingStatus = 'ACTIVE' | 'ARCHIVED';

// временно: userId из заголовка (как в заявках)
function getUserIdFromRequest(req: Request): string {
  const headerId = req.header('x-user-id');
  return headerId || 'test-user-1';
}

// ===== USER: GET /api/trainings/my =====
export async function getMyTrainingsHandler(req: Request, res: Response) {
  try {
    const userId = getUserIdFromRequest(req);
    const trainings = await getMyTrainings(userId);
    return res.json(trainings);
  } catch (err) {
    console.error('getMyTrainingsHandler error', err);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

// ===== ADMIN: GET /api/admin/trainings =====
export async function adminListTrainingsHandler(req: Request, res: Response) {
  try {
    const status = req.query.status as TrainingStatus | undefined;
    const trainings = await adminListTrainings(status);
    return res.json(trainings);
  } catch (err) {
    console.error('adminListTrainingsHandler error', err);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

// ===== ADMIN: POST /api/admin/trainings =====
export async function adminCreateTrainingHandler(req: Request, res: Response) {
  try {
    const { userId, title, description } = req.body as {
      userId?: string;
      title?: string;
      description?: string;
    };

    if (!userId || !title) {
      return res
        .status(400)
        .json({ message: 'userId и title обязательны' });
    }

    // Получаем путь к загруженному файлу (если есть)
    const planFileUrl = req.file
      ? `/api/admin/trainings/download/${req.file.filename}`
      : undefined;
    const planStoredFilename = req.file ? req.file.filename : undefined;
    const planOriginalName = req.file ? req.file.originalname : undefined;

    const training = await adminCreateTraining({
      userId,
      title,
      description,
      planFileUrl,
      planStoredFilename,
      planOriginalName,
    });

    return res.status(201).json(training);
  } catch (err) {
    console.error('adminCreateTrainingHandler error', err);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

// ===== ADMIN: PATCH /api/admin/trainings/:id =====

// ===== USER: GET /api/trainings/:id/plan =====
export async function getTrainingPlanHandler(req: Request, res: Response) {
  try {
    const { id } = req.params;

    const { TrainingModel } = await import('../modules/training.model');
    const training = await TrainingModel.findById(id).lean().exec();
    if (!training) return res.status(404).json({ message: 'Training not found' });

    // Authorization: allow if owner (x-user-id) or JWT role TRAINER/ADMIN or owner via JWT
    const auth = req.header('Authorization') || req.header('authorization');
    let userRole: string | undefined;
    let userIdFromToken: string | undefined;
    if (auth && auth.startsWith('Bearer ')) {
      try {
        const jwt = await import('jsonwebtoken');
        const secret = process.env.JWT_SECRET;
        if (secret) {
          const decoded = jwt.verify(auth.slice(7).trim(), secret) as any;
          userRole = decoded.role;
          userIdFromToken = decoded.userId;
        }
      } catch (e) {
        // ignore invalid token here — we'll fall back to header userId
      }
    }

    const headerUser = req.header('x-user-id');
    const isOwner = (headerUser && headerUser === (training as any).userId) || (userIdFromToken && userIdFromToken === String((training as any).userId));
    if (!isOwner && !['TRAINER', 'ADMIN'].includes(userRole || '')) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    // Определим имя файла: по planStoredFilename если есть, иначе извлечём из planFileUrl
    let filename: string | undefined = (training as any).planStoredFilename;
    if (!filename && (training as any).planFileUrl) {
      const parts = (training as any).planFileUrl.split('/');
      filename = parts[parts.length - 1];
    }

    if (!filename) return res.status(404).json({ message: 'No plan file' });

    const path = await import('path');
    const fs = await import('fs');
    let filepath = path.join(__dirname, '../../uploads', filename);

    if (!fs.existsSync(filepath)) {
      // Найдём в каталоге по timestamp-части
      const dir = path.join(__dirname, '../../uploads');
      const files = fs.readdirSync(dir);
      const m = filename.match(/(\d{8,})/);
      const digits = m ? m[1] : null;
      let match: string | undefined;
      if (digits) {
        match = files.find((f) => f.includes(digits));
      }
      if (!match) {
        match = files.find((f) => f === filename || f.includes(filename));
      }
      if (!match) return res.status(404).json({ message: 'File not found' });
      filepath = path.join(dir, match);
    }

    return res.download(filepath);
  } catch (err) {
    console.error('getTrainingPlanHandler error', err);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

// ===== USER: GET /api/trainings/:id =====
export async function getTrainingByIdHandler(req: Request, res: Response) {
  try {
    const { id } = req.params;
    console.log('getTrainingByIdHandler called for id=', id);
    const { TrainingModel } = await import('../modules/training.model');
    const training = await TrainingModel.findById(id).lean().exec();
    console.log('getTrainingByIdHandler found training=', !!training);
    if (!training) return res.status(404).json({ message: 'Training not found' });
    return res.json(training);
  } catch (err) {
    console.error('getTrainingByIdHandler error', err);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

// ===== ADMIN: PATCH /api/admin/trainings/:id =====
export async function adminUpdateTrainingHandler(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const { title, description, planFileUrl, status } = req.body as {
      title?: string;
      description?: string;
      planFileUrl?: string;
      status?: TrainingStatus;
    };

    if (status && !['ACTIVE', 'ARCHIVED'].includes(status)) {
      return res.status(400).json({ message: 'Некорректный статус' });
    }

    const updated = await adminUpdateTraining(id, {
      title,
      description,
      planFileUrl,
      status,
    });

    if (!updated) {
      return res.status(404).json({ message: 'Тренировка не найдена' });
    }

    return res.json(updated);
  } catch (err) {
    console.error('adminUpdateTrainingHandler error', err);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

// ===== ADMIN: DELETE /api/admin/trainings/:id =====
export async function adminDeleteTrainingHandler(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const deleted = await adminDeleteTraining(id);

    if (!deleted) {
      return res.status(404).json({ message: 'Тренировка не найдена' });
    }

    return res.json({ success: true });
  } catch (err) {
    console.error('adminDeleteTrainingHandler error', err);
    return res.status(500).json({ message: 'Internal server error' });
  }
}
