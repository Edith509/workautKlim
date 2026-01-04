// src/services/training.service.ts
import { TrainingModel } from '../modules/training.model';
import { TrainingStatus, TrainingAttrs } from '../modules/training.types';

/**
 * Тренировки конкретного пользователя (для вкладки "Мои тренировки")
 */
export async function getMyTrainings(userId: string) {
  return TrainingModel.find({ userId }).sort({ createdAt: -1 }).lean().exec();
}

/**
 * Список тренировок для админа (опционально с фильтром по статусу)
 */
export async function adminListTrainings(status?: TrainingStatus) {
  const filter: Partial<{ status: TrainingStatus }> = {};
  if (status) {
    filter.status = status;
  }

  return TrainingModel.find(filter).sort({ createdAt: -1 }).lean().exec();
}

/**
 * Создание тренировки (админ)
 */
export async function adminCreateTraining(data: TrainingAttrs) {
  const training = new TrainingModel(data);
  return training.save();
}

/**
 * Обновление тренировки
 */
export async function adminUpdateTraining(id: string, data: Partial<TrainingAttrs>) {
  return TrainingModel.findByIdAndUpdate(id, data, { new: true });
}

/**
 * Удаление тренировки
 */
export async function adminDeleteTraining(id: string) {
  return TrainingModel.findByIdAndDelete(id);
}
