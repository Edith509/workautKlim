"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.getMyTrainingsHandler = getMyTrainingsHandler;
exports.adminListTrainingsHandler = adminListTrainingsHandler;
exports.adminCreateTrainingHandler = adminCreateTrainingHandler;
exports.getTrainingPlanHandler = getTrainingPlanHandler;
exports.getTrainingByIdHandler = getTrainingByIdHandler;
exports.adminUpdateTrainingHandler = adminUpdateTrainingHandler;
exports.adminDeleteTrainingHandler = adminDeleteTrainingHandler;
const training_service_1 = require("../services/training.service");
// временно: userId из заголовка (как в заявках)
function getUserIdFromRequest(req) {
    const headerId = req.header('x-user-id');
    return headerId || 'test-user-1';
}
// ===== USER: GET /api/trainings/my =====
async function getMyTrainingsHandler(req, res) {
    try {
        const userId = getUserIdFromRequest(req);
        const trainings = await (0, training_service_1.getMyTrainings)(userId);
        return res.json(trainings);
    }
    catch (err) {
        console.error('getMyTrainingsHandler error', err);
        return res.status(500).json({ message: 'Internal server error' });
    }
}
// ===== ADMIN: GET /api/admin/trainings =====
async function adminListTrainingsHandler(req, res) {
    try {
        const status = req.query.status;
        const trainings = await (0, training_service_1.adminListTrainings)(status);
        return res.json(trainings);
    }
    catch (err) {
        console.error('adminListTrainingsHandler error', err);
        return res.status(500).json({ message: 'Internal server error' });
    }
}
// ===== ADMIN: POST /api/admin/trainings =====
async function adminCreateTrainingHandler(req, res) {
    try {
        const { userId, title, description } = req.body;
        if (!userId || !title) {
            return res
                .status(400)
                .json({ message: 'userId и title обязательны' });
        }
        // Получаем путь к загруженному файлу (если есть)
        const planFileUrl = req.file
            ? `/api/admin/trainings/download/${req.file.filename}`
            : undefined;
        const planStoredFilename = req.file ? req.file.filename : undefined;
        const planOriginalName = req.file ? req.file.originalname : undefined;
        const training = await (0, training_service_1.adminCreateTraining)({
            userId,
            title,
            description,
            planFileUrl,
            planStoredFilename,
            planOriginalName,
        });
        return res.status(201).json(training);
    }
    catch (err) {
        console.error('adminCreateTrainingHandler error', err);
        return res.status(500).json({ message: 'Internal server error' });
    }
}
// ===== ADMIN: PATCH /api/admin/trainings/:id =====
// ===== USER: GET /api/trainings/:id/plan =====
async function getTrainingPlanHandler(req, res) {
    try {
        const { id } = req.params;
        const { TrainingModel } = await Promise.resolve().then(() => __importStar(require('../modules/training.model')));
        const training = await TrainingModel.findById(id).lean().exec();
        if (!training)
            return res.status(404).json({ message: 'Training not found' });
        // Authorization: allow if owner (x-user-id) or JWT role TRAINER/ADMIN or owner via JWT
        const auth = req.header('Authorization') || req.header('authorization');
        let userRole;
        let userIdFromToken;
        if (auth && auth.startsWith('Bearer ')) {
            try {
                const jwt = await Promise.resolve().then(() => __importStar(require('jsonwebtoken')));
                const secret = process.env.JWT_SECRET;
                if (secret) {
                    const decoded = jwt.verify(auth.slice(7).trim(), secret);
                    userRole = decoded.role;
                    userIdFromToken = decoded.userId;
                }
            }
            catch (e) {
                // ignore invalid token here — we'll fall back to header userId
            }
        }
        const headerUser = req.header('x-user-id');
        const isOwner = (headerUser && headerUser === training.userId) || (userIdFromToken && userIdFromToken === String(training.userId));
        if (!isOwner && !['TRAINER', 'ADMIN'].includes(userRole || '')) {
            return res.status(403).json({ message: 'Forbidden' });
        }
        // Определим имя файла: по planStoredFilename если есть, иначе извлечём из planFileUrl
        let filename = training.planStoredFilename;
        if (!filename && training.planFileUrl) {
            const parts = training.planFileUrl.split('/');
            filename = parts[parts.length - 1];
        }
        if (!filename)
            return res.status(404).json({ message: 'No plan file' });
        const path = await Promise.resolve().then(() => __importStar(require('path')));
        const fs = await Promise.resolve().then(() => __importStar(require('fs')));
        let filepath = path.join(__dirname, '../../uploads', filename);
        if (!fs.existsSync(filepath)) {
            // Найдём в каталоге по timestamp-части
            const dir = path.join(__dirname, '../../uploads');
            const files = fs.readdirSync(dir);
            const m = filename.match(/(\d{8,})/);
            const digits = m ? m[1] : null;
            let match;
            if (digits) {
                match = files.find((f) => f.includes(digits));
            }
            if (!match) {
                match = files.find((f) => f === filename || f.includes(filename));
            }
            if (!match)
                return res.status(404).json({ message: 'File not found' });
            filepath = path.join(dir, match);
        }
        return res.download(filepath);
    }
    catch (err) {
        console.error('getTrainingPlanHandler error', err);
        return res.status(500).json({ message: 'Internal server error' });
    }
}
// ===== USER: GET /api/trainings/:id =====
async function getTrainingByIdHandler(req, res) {
    try {
        const { id } = req.params;
        console.log('getTrainingByIdHandler called for id=', id);
        const { TrainingModel } = await Promise.resolve().then(() => __importStar(require('../modules/training.model')));
        const training = await TrainingModel.findById(id).lean().exec();
        console.log('getTrainingByIdHandler found training=', !!training);
        if (!training)
            return res.status(404).json({ message: 'Training not found' });
        return res.json(training);
    }
    catch (err) {
        console.error('getTrainingByIdHandler error', err);
        return res.status(500).json({ message: 'Internal server error' });
    }
}
// ===== ADMIN: PATCH /api/admin/trainings/:id =====
async function adminUpdateTrainingHandler(req, res) {
    try {
        const { id } = req.params;
        const { title, description, planFileUrl, status } = req.body;
        if (status && !['ACTIVE', 'ARCHIVED'].includes(status)) {
            return res.status(400).json({ message: 'Некорректный статус' });
        }
        const updated = await (0, training_service_1.adminUpdateTraining)(id, {
            title,
            description,
            planFileUrl,
            status,
        });
        if (!updated) {
            return res.status(404).json({ message: 'Тренировка не найдена' });
        }
        return res.json(updated);
    }
    catch (err) {
        console.error('adminUpdateTrainingHandler error', err);
        return res.status(500).json({ message: 'Internal server error' });
    }
}
// ===== ADMIN: DELETE /api/admin/trainings/:id =====
async function adminDeleteTrainingHandler(req, res) {
    try {
        const { id } = req.params;
        const deleted = await (0, training_service_1.adminDeleteTraining)(id);
        if (!deleted) {
            return res.status(404).json({ message: 'Тренировка не найдена' });
        }
        return res.json({ success: true });
    }
    catch (err) {
        console.error('adminDeleteTrainingHandler error', err);
        return res.status(500).json({ message: 'Internal server error' });
    }
}
