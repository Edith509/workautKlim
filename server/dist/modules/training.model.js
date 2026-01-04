"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TrainingModel = void 0;
// src/modules/training.model.ts
const mongoose_1 = require("mongoose");
const trainingSchema = new mongoose_1.Schema({
    userId: { type: String, required: true }, // пока строка, потом можно сделать ObjectId
    title: { type: String, required: true },
    description: { type: String },
    status: {
        type: String,
        enum: ['ACTIVE', 'ARCHIVED'],
        default: 'ACTIVE',
    },
    planFileUrl: { type: String },
}, { timestamps: true });
exports.TrainingModel = (0, mongoose_1.model)('Training', trainingSchema);
