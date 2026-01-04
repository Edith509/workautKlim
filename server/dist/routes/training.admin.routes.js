"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// src/routes/training.admin.routes.ts
const express_1 = require("express");
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const multer_1 = require("../config/multer");
const training_controller_1 = require("../controllers/training.controller");
const auth_1 = require("../middlewares/auth");
const router = (0, express_1.Router)();
// Protect all admin routes: only TRAINER or ADMIN
router.use((req, res, next) => (0, auth_1.authMiddleware)(req, res, next));
router.use((0, auth_1.requireRole)('TRAINER', 'ADMIN'));
// GET /api/admin/trainings
router.get('/', training_controller_1.adminListTrainingsHandler);
// GET /api/admin/trainings/download/:filename - скачивание файла плана
router.get('/download/:filename', (req, res) => {
    try {
        const filename = req.params.filename;
        // Защита от path traversal атак
        if (filename.includes('..') || filename.includes('/')) {
            return res.status(400).json({ message: 'Invalid filename' });
        }
        let filepath = path_1.default.join(__dirname, '../../uploads', filename);
        // Проверяем, существует ли файл
        if (!fs_1.default.existsSync(filepath)) {
            // Попробуем найти файл по части названия (например, по timestamp внутри имени),
            // это помогает, если имя файла содержит non-ASCII символы и клиент прислал иное кодирование.
            const dir = path_1.default.join(__dirname, '../../uploads');
            const files = fs_1.default.readdirSync(dir);
            console.log('download: requested filename param ->', filename);
            console.log('download: uploads dir files ->', files);
            // Попытка выделить длинную последовательность цифр (timestamp)
            const m = filename.match(/(\d{8,})/);
            const digits = m ? m[1] : null;
            console.log('download: digits found ->', digits);
            let match;
            if (digits) {
                match = files.find((f) => f.includes(digits));
                console.log('download: found by digits ->', match);
            }
            // Если не нашли по цифрам — попробуем простое точное вхождение
            if (!match) {
                match = files.find((f) => f === filename || f.includes(filename));
                console.log('download: found by direct match ->', match);
            }
            if (!match) {
                console.log('download: no match -> returning 404');
                return res.status(404).json({ message: 'File not found' });
            }
            filepath = path_1.default.join(dir, match);
            console.log('download: resolved filepath ->', filepath);
        }
        // Отправляем файл
        res.download(filepath);
    }
    catch (err) {
        console.error('Download file error', err);
        return res.status(500).json({ message: 'Internal server error' });
    }
});
// POST /api/admin/trainings (with file upload)
router.post('/', multer_1.upload.single('planFile'), training_controller_1.adminCreateTrainingHandler);
// PATCH /api/admin/trainings/:id
router.patch('/:id', training_controller_1.adminUpdateTrainingHandler);
// DELETE /api/admin/trainings/:id
router.delete('/:id', training_controller_1.adminDeleteTrainingHandler);
exports.default = router;
