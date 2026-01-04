// src/modules/application/application.service.ts
import { ApplicationModel } from '../modules/application.model';
import {
  ApplicationAttrs,
  ApplicationDoc,
  ApplicationStatus,
} from '../modules/application.types';

// одна активная заявка на юзера (NEW или APPROVED)
export async function findActiveApplicationByUserId(
  userId: string,
): Promise<ApplicationDoc | null> {
  return ApplicationModel.findOne({
    userId,
    status: { $in: ['NEW', 'APPROVED'] },
  }).exec();
}

export async function createApplication(
  attrs: ApplicationAttrs,
): Promise<ApplicationDoc> {
  const created = await ApplicationModel.create({
    ...attrs,
    status: 'NEW',
  });
  return created;
}

export async function findLatestApplicationByUserId(
  userId: string,
): Promise<ApplicationDoc | null> {
  return ApplicationModel.findOne({ userId }).sort({ createdAt: -1 }).exec();
}

/* ------------ АДМИНСКИЕ ФУНКЦИИ ------------ */

// список заявок для тренера
export async function listApplications(
  status?: ApplicationStatus,
): Promise<ApplicationDoc[]> {
  const filter: any = {};
  if (status) {
    filter.status = status;
  }

  return ApplicationModel.find(filter)
    .sort({ createdAt: -1 })
    .exec();
}

// изменение статуса заявки
export async function updateApplicationStatus(
  id: string,
  status: ApplicationStatus,
): Promise<ApplicationDoc | null> {
  return ApplicationModel.findByIdAndUpdate(
    id,
    { status },
    { new: true },
  ).exec();
}
