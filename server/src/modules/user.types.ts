// src/modules/user.types.ts
export type UserRole = 'USER' | 'TRAINER' | 'ADMIN';

export interface UserAttrs {
  telegramId: number;
  username?: string;
  firstName?: string;
  lastName?: string;
  role?: UserRole;
}

export interface UserDoc {
  _id: string;
  telegramId: number;
  username?: string;
  firstName?: string;
  lastName?: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}
