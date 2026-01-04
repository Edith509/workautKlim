"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getMyTrainings = getMyTrainings;
exports.adminListTrainings = adminListTrainings;
exports.adminCreateTraining = adminCreateTraining;
exports.adminUpdateTraining = adminUpdateTraining;
exports.adminDeleteTraining = adminDeleteTraining;
// src/services/training.service.ts
const training_model_1 = require("../modules/training.model");
/**
 * Тренировки конкретного пользователя (для вкладки "Мои тренировки")
 */
async function getMyTrainings(userId) {
    return training_model_1.TrainingModel.find({ userId }).sort({ createdAt: -1 }).lean().exec();
}
/**
 * Список тренировок для админа (опционально с фильтром по статусу)
 */
async function adminListTrainings(status) {
    const filter = {};
    if (status) {
        filter.status = status;
    }
    return training_model_1.TrainingModel.find(filter).sort({ createdAt: -1 }).lean().exec();
}
/**
 * Создание тренировки (админ)
 */
async function adminCreateTraining(data) {
    const training = new training_model_1.TrainingModel(data);
    return training.save();
}
/**
 * Обновление тренировки
 */
async function adminUpdateTraining(id, data) {
    return training_model_1.TrainingModel.findByIdAndUpdate(id, data, { new: true });
}
/**
 * Удаление тренировки
 */
async function adminDeleteTraining(id) {
    return training_model_1.TrainingModel.findByIdAndDelete(id);
}
