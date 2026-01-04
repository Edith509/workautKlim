// src/modules/application/application.controller.ts
import { Request, Response } from 'express';
import {
  createApplication,
  findActiveApplicationByUserId,
  findLatestApplicationByUserId,
  listApplications,
  updateApplicationStatus,
} from '../services/application.service';
import {
  ApplicationAttrs,
  ApplicationStatus,
} from '../modules/application.types';

// ВРЕМЕННО: берём userId из заголовка или используем тестовый
function getUserIdFromRequest(req: Request): string {
  const headerId = req.header('x-user-id');
  return headerId || 'test-user-1';
}

// ============ ПОЛЬЗОВАТЕЛЬСКИЕ ХЕНДЛЕРЫ ============ //

// POST /api/applications
export async function createApplicationHandler(req: Request, res: Response) {
  try {
    const userId = getUserIdFromRequest(req);

    const { name, age, weight, height, medical, goal } =
      req.body as Partial<ApplicationAttrs>;

    if (!name || !age || !weight || !height || !medical || !goal) {
      return res.status(400).json({ message: 'Все поля обязательны' });
    }

    // проверяем активную заявку
    const existing = await findActiveApplicationByUserId(userId);
    if (existing) {
      return res.status(409).json({
        message: 'Активная заявка уже существует',
        application: existing,
      });
    }

    const created = await createApplication({
      userId,
      name,
      age,
      weight,
      height,
      medical,
      goal,
    });

    return res.status(201).json(created);
  } catch (err) {
    console.error('createApplicationHandler error', err);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

// GET /api/applications/my
export async function getMyApplicationHandler(req: Request, res: Response) {
  try {
    const userId = getUserIdFromRequest(req);
    const application = await findLatestApplicationByUserId(userId);
    return res.json(application || null);
  } catch (err) {
    console.error('getMyApplicationHandler error', err);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

// ============ АДМИНСКИЕ ХЕНДЛЕРЫ ============ //

// GET /api/admin/applications
export async function adminListApplicationsHandler(
  req: Request,
  res: Response,
) {
  try {
    const status = req.query.status as ApplicationStatus | undefined;
    const apps = await listApplications(status);
    return res.json(apps);
  } catch (err) {
    console.error('adminListApplicationsHandler error', err);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

// PATCH /api/admin/applications/:id/status
export async function adminUpdateApplicationStatusHandler(
  req: Request,
  res: Response,
) {
  try {
    const { id } = req.params;
    const { status } = req.body as { status?: ApplicationStatus };

    if (!status || !['NEW', 'APPROVED', 'REJECTED'].includes(status)) {
      return res.status(400).json({ message: 'Некорректный статус' });
    }

    const updated = await updateApplicationStatus(id, status);
    if (!updated) {
      return res.status(404).json({ message: 'Заявка не найдена' });
    }

    return res.json(updated);
  } catch (err) {
    console.error('adminUpdateApplicationStatusHandler error', err);
    return res.status(500).json({ message: 'Internal server error' });
  }
}
