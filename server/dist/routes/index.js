"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// src/routes/index.ts
const express_1 = require("express");
// заявки
const application_routes_1 = __importDefault(require("./application.routes"));
const application_admin_routes_1 = __importDefault(require("./application.admin.routes"));
// тренировки
const training_routes_1 = __importDefault(require("./training.routes"));
const training_admin_routes_1 = __importDefault(require("./training.admin.routes"));
// телеграм-бот
const telegram_routes_1 = __importDefault(require("./telegram.routes"));
const auth_routes_1 = __importDefault(require("./auth.routes"));
const dev_routes_1 = __importDefault(require("./dev.routes"));
const router = (0, express_1.Router)();
// ======= health-check =======
router.get('/health', (req, res) => {
    res.json({ status: 'ok', message: 'Gym Trainer API is running' });
});
//
// ======= Публичные роуты пользователя =======
//
// заявки пользователя  ->  /api/applications/*
router.use('/applications', application_routes_1.default);
// тренировки пользователя -> /api/trainings/*
router.use('/trainings', training_routes_1.default);
console.log('Routes: mounted /trainings');
// debug: перечислим маршруты внутри trainingRouter (method + path)
// (works for Express Router internals)
const trStack = training_routes_1.default.stack || [];
console.log('training router stack length:', trStack.length);
for (const [i, layer] of trStack.entries()) {
    console.log('layer', i, Object.keys(layer));
    if (layer.route && layer.route.path) {
        const methods = Object.keys(layer.route.methods).join(',').toUpperCase();
        console.log(`training route: [${methods}] /trainings${layer.route.path}`);
    }
}
//
// ======= Админские роуты тренера =======
//
// заявки админ -> /api/admin/applications/*
router.use('/admin/applications', application_admin_routes_1.default);
// тренировки админ -> /api/admin/trainings/*
router.use('/admin/trainings', training_admin_routes_1.default);
//
// ======= Telegram API =======
//
// телеграм-бот -> /api/telegram/*
router.use('/telegram', telegram_routes_1.default);
router.use('/auth', auth_routes_1.default);
// Dev helpers (only mounted in non-production)
if (process.env.NODE_ENV !== 'production') {
    router.use('/dev', dev_routes_1.default);
}
// debug: перечислим все слои router-a (routes + subrouters)
const apiStack = router.stack || [];
console.log('api router stack length:', apiStack.length);
for (const [i, layer] of apiStack.entries()) {
    if (layer.route && layer.route.path) {
        const methods = Object.keys(layer.route.methods).join(',').toUpperCase();
        console.log(`api route: [${methods}] ${layer.route.path}`);
    }
    else if (layer.name === 'router') {
        console.log('api subrouter layer', i, 'mountpath-like:', layer.regexp && layer.regexp.source);
    }
    else {
        console.log('api layer', i, Object.keys(layer));
    }
}
exports.default = router;
