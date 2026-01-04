// src/modules/training.types.ts

export type TrainingStatus = 'ACTIVE' | 'ARCHIVED';

export interface TrainingAttrs {
  userId: string;          // id пользователя (из коллекции users)
  title: string;           // название тренировки
  description?: string;    // опционально: "Масса 4 недели"
  status?: TrainingStatus; // по умолчанию ACTIVE
  planFileUrl?: string;    // ссылка на Excel / Google Sheets и т.п.
  planStoredFilename?: string; // имя файла в uploads (ascii-safe filename)
  planOriginalName?: string; // оригинальное имя файла, загруженное админом
}

export interface TrainingFilters {
  userId?: string;
  status?: TrainingStatus;
}
