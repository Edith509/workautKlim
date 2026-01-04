"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ApplicationModel = void 0;
// src/modules/application/application.model.ts
const mongoose_1 = require("mongoose");
const applicationSchema = new mongoose_1.Schema({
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
}, {
    timestamps: true,
});
exports.ApplicationModel = (0, mongoose_1.model)('Application', applicationSchema);
