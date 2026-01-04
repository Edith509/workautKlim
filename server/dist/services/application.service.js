"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.findActiveApplicationByUserId = findActiveApplicationByUserId;
exports.createApplication = createApplication;
exports.findLatestApplicationByUserId = findLatestApplicationByUserId;
exports.listApplications = listApplications;
exports.updateApplicationStatus = updateApplicationStatus;
// src/modules/application/application.service.ts
const application_model_1 = require("../modules/application.model");
// одна активная заявка на юзера (NEW или APPROVED)
async function findActiveApplicationByUserId(userId) {
    return application_model_1.ApplicationModel.findOne({
        userId,
        status: { $in: ['NEW', 'APPROVED'] },
    }).exec();
}
async function createApplication(attrs) {
    const created = await application_model_1.ApplicationModel.create({
        ...attrs,
        status: 'NEW',
    });
    return created;
}
async function findLatestApplicationByUserId(userId) {
    return application_model_1.ApplicationModel.findOne({ userId }).sort({ createdAt: -1 }).exec();
}
/* ------------ АДМИНСКИЕ ФУНКЦИИ ------------ */
// список заявок для тренера
async function listApplications(status) {
    const filter = {};
    if (status) {
        filter.status = status;
    }
    return application_model_1.ApplicationModel.find(filter)
        .sort({ createdAt: -1 })
        .exec();
}
// изменение статуса заявки
async function updateApplicationStatus(id, status) {
    return application_model_1.ApplicationModel.findByIdAndUpdate(id, { status }, { new: true }).exec();
}
