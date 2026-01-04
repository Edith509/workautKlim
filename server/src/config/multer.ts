// src/config/multer.ts
import multer from 'multer';
import path from 'path';

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../../uploads'));
  },
  filename: (req, file, cb) => {
    // Сохраняем файл с безопасным ASCII-именем: timestamp + случайный hex + ext
    const timestamp = Date.now();
    const random = Math.random().toString(16).slice(2, 10);
    const ext = path.extname(file.originalname);
    cb(null, `${timestamp}-${random}${ext}`);
  },
});

// Фильтр: только Excel файлы (на время тестирования отключен)
const fileFilter = (req: any, file: Express.Multer.File, cb: any) => {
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

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB
  },
});
