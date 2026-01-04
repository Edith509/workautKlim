"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createApplicationHandler = createApplicationHandler;
exports.getMyApplicationHandler = getMyApplicationHandler;
exports.adminListApplicationsHandler = adminListApplicationsHandler;
exports.adminUpdateApplicationStatusHandler = adminUpdateApplicationStatusHandler;
const application_service_1 = require("../services/application.service");
// ВРЕМЕННО: берём userId из заголовка или используем тестовый
function getUserIdFromRequest(req) {
    const headerId = req.header('x-user-id');
    return headerId || 'test-user-1';
}
// ============ ПОЛЬЗОВАТЕЛЬСКИЕ ХЕНДЛЕРЫ ============ //
// POST /api/applications
async function createApplicationHandler(req, res) {
    try {
        const userId = getUserIdFromRequest(req);
        const { name, age, weight, height, medical, goal } = req.body;
        if (!name || !age || !weight || !height || !medical || !goal) {
            return res.status(400).json({ message: 'Все поля обязательны' });
        }
        // проверяем активную заявку
        const existing = await (0, application_service_1.findActiveApplicationByUserId)(userId);
        if (existing) {
            return res.status(409).json({
                message: 'Активная заявка уже существует',
                application: existing,
            });
        }
        const created = await (0, application_service_1.createApplication)({
            userId,
            name,
            age,
            weight,
            height,
            medical,
            goal,
        });
        return res.status(201).json(created);
    }
    catch (err) {
        console.error('createApplicationHandler error', err);
        return res.status(500).json({ message: 'Internal server error' });
    }
}
// GET /api/applications/my
async function getMyApplicationHandler(req, res) {
    try {
        const userId = getUserIdFromRequest(req);
        const application = await (0, application_service_1.findLatestApplicationByUserId)(userId);
        return res.json(application || null);
    }
    catch (err) {
        console.error('getMyApplicationHandler error', err);
        return res.status(500).json({ message: 'Internal server error' });
    }
}
// ============ АДМИНСКИЕ ХЕНДЛЕРЫ ============ //
// GET /api/admin/applications
async function adminListApplicationsHandler(req, res) {
    try {
        const status = req.query.status;
        const apps = await (0, application_service_1.listApplications)(status);
        return res.json(apps);
    }
    catch (err) {
        console.error('adminListApplicationsHandler error', err);
        return res.status(500).json({ message: 'Internal server error' });
    }
}
// PATCH /api/admin/applications/:id/status
async function adminUpdateApplicationStatusHandler(req, res) {
    try {
        const { id } = req.params;
        const { status } = req.body;
        if (!status || !['NEW', 'APPROVED', 'REJECTED'].includes(status)) {
            return res.status(400).json({ message: 'Некорректный статус' });
        }
        const updated = await (0, application_service_1.updateApplicationStatus)(id, status);
        if (!updated) {
            return res.status(404).json({ message: 'Заявка не найдена' });
        }
        return res.json(updated);
    }
    catch (err) {
        console.error('adminUpdateApplicationStatusHandler error', err);
        return res.status(500).json({ message: 'Internal server error' });
    }
}
