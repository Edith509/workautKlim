// src/modules/training.model.ts
import { Schema, model, Document } from 'mongoose';
import { TrainingAttrs, TrainingStatus } from './training.types';

export interface TrainingDoc extends Document {
  userId: string;
  title: string;
  description?: string;
  status: TrainingStatus;
  planFileUrl?: string;
  planStoredFilename?: string;
  planOriginalName?: string;
  createdAt: Date;
  updatedAt: Date;
}

const trainingSchema = new Schema<TrainingDoc>(
  {
    userId: { type: String, required: true }, // пока строка, потом можно сделать ObjectId
    title: { type: String, required: true },
    description: { type: String },
    status: {
      type: String,
      enum: ['ACTIVE', 'ARCHIVED'],
      default: 'ACTIVE',
    },
    planFileUrl: { type: String },
  },
  { timestamps: true },
);

export const TrainingModel = model<TrainingDoc>('Training', trainingSchema);
