"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// src/routes/training.routes.ts
const express_1 = require("express");
const training_controller_1 = require("../controllers/training.controller");
const router = (0, express_1.Router)();
// GET /api/trainings/my
router.get('/my', training_controller_1.getMyTrainingsHandler);
// GET /api/trainings/:id/plan
router.get('/:id/plan', training_controller_1.getTrainingPlanHandler);
// GET /api/trainings/:id
router.get('/:id', training_controller_1.getTrainingByIdHandler);
exports.default = router;
