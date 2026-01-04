"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// src/modules/application/application.admin.routes.ts
const express_1 = require("express");
const application_controller_1 = require("../controllers/application.controller");
const auth_1 = require("../middlewares/auth");
const router = (0, express_1.Router)();
// protect admin routes
router.use((req, res, next) => (0, auth_1.authMiddleware)(req, res, next));
router.use((0, auth_1.requireRole)('TRAINER', 'ADMIN'));
// GET /api/admin/applications
router.get('/', application_controller_1.adminListApplicationsHandler);
// PATCH /api/admin/applications/:id/status
router.patch('/:id/status', application_controller_1.adminUpdateApplicationStatusHandler);
exports.default = router;
