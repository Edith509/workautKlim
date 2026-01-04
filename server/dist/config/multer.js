"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.upload = void 0;
// src/config/multer.ts
const multer_1 = __importDefault(require("multer"));
const path_1 = __importDefault(require("path"));
const storage = multer_1.default.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path_1.default.join(__dirname, '../../uploads'));
    },
    filename: (req, file, cb) => {
        // Сохраняем файл с безопасным ASCII-именем: timestamp + случайный hex + ext
        const timestamp = Date.now();
        const random = Math.random().toString(16).slice(2, 10);
        const ext = path_1.default.extname(file.originalname);
        cb(null, `${timestamp}-${random}${ext}`);
    },
});
// Фильтр: только Excel файлы (на время тестирования отключен)
const fileFilter = (req, file, cb) => {
    // const allowedMimes = [
    //   'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
    //   'application/vnd.ms-excel', // .xls
    // ];
    // if (allowedMimes.includes(file.mimetype)) {
    //   cb(null, true);
    // } else {
    //   cb(new Error('Только Excel файлы (.xlsx, .xls) разрешены'));
    // }
    cb(null, true); // Примем любой файл для тестирования
};
exports.upload = (0, multer_1.default)({
    storage,
    fileFilter,
    limits: {
        fileSize: 10 * 1024 * 1024, // 10 MB
    },
});
