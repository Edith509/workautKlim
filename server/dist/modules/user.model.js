"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserModel = void 0;
// src/modules/user.model.ts
const mongoose_1 = require("mongoose");
const userSchema = new mongoose_1.Schema({
    telegramId: { type: Number, required: true, unique: true },
    username: { type: String },
    firstName: { type: String },
    lastName: { type: String },
    role: {
        type: String,
        enum: ['USER', 'TRAINER', 'ADMIN'],
        default: 'USER',
    },
}, {
    timestamps: true,
});
exports.UserModel = (0, mongoose_1.model)('User', userSchema);
