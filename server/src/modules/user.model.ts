// src/modules/user.model.ts
import { Schema, model } from 'mongoose';
import { UserDoc } from './user.types';

const userSchema = new Schema<UserDoc>(
  {
    telegramId: { type: Number, required: true, unique: true },
    username: { type: String },
    firstName: { type: String },
    lastName: { type: String },
    role: {
      type: String,
      enum: ['USER', 'TRAINER', 'ADMIN'],
      default: 'USER',
    },
  },
  {
    timestamps: true,
  },
);

export const UserModel = model<UserDoc>('User', userSchema);
