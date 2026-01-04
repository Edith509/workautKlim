"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// src/modules/application/application.routes.ts
const express_1 = require("express");
const application_controller_1 = require("../controllers/application.controller");
const router = (0, express_1.Router)();
// POST /api/applications
router.post('/', application_controller_1.createApplicationHandler);
// GET /api/applications/my
router.get('/my', application_controller_1.getMyApplicationHandler);
exports.default = router;
