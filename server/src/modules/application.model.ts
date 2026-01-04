// src/modules/application/application.model.ts
import { Schema, model } from 'mongoose';
import { ApplicationDoc } from './application.types';

const applicationSchema = new Schema<ApplicationDoc>(
  {
    userId: { type: String, required: true },

    name: { type: String, required: true },
    age: { type: Number, required: true },
    weight: { type: Number, required: true },
    height: { type: Number, required: true },

    medical: { type: String, required: true },

    goal: {
      type: String,
      enum: ['loss', 'mass', 'quality'],
      required: true,
    },

    status: {
      type: String,
      enum: ['NEW', 'APPROVED', 'REJECTED'],
      default: 'NEW',
    },
  },
  {
    timestamps: true,
  },
);

export const ApplicationModel = model<ApplicationDoc>(
  'Application',
  applicationSchema,
);
