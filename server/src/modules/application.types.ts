// src/modules/application/application.types.ts

export type ApplicationStatus = 'NEW' | 'APPROVED' | 'REJECTED';
export type TrainingGoal = 'loss' | 'mass' | 'quality';

export interface ApplicationAttrs {
  userId: string;   // id пользователя (пока строка, потом будет телеграм id)

  name: string;
  age: number;
  weight: number;
  height: number;
  medical: string;
  goal: TrainingGoal;
}

export interface ApplicationDoc extends ApplicationAttrs {
  _id: string;
  status: ApplicationStatus;
  createdAt: Date;
  updatedAt: Date;
}
