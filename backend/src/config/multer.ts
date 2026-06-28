import multer from 'multer';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { env } from './env';
import fs from 'fs';

// Ensure upload directory exists on startup
const uploadDir = path.resolve(env.UPLOAD_DIR);
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadDir);
  },
  filename: (_req, _file, cb) => {
    // Physical filename: UUID + .bin (hides original extension from filesystem)
    const physicalName = `${uuidv4()}.bin`;
    cb(null, physicalName);
  },
});

// Validate file before accepting
const fileFilter: multer.Options['fileFilter'] = (_req, _file, cb) => {
  // Block potentially dangerous executable types
  const blockedMimes = [
    'application/x-msdownload',
    'application/x-executable',
    'application/x-dosexec',
  ];

  if (blockedMimes.includes(_file.mimetype)) {
    cb(new Error('File type not allowed'));
    return;
  }

  cb(null, true);
};

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024 * 1024, // 10 GB per file max (adjust as needed)
    files: 50, // max 50 files per request
  },
});

export { uploadDir };
