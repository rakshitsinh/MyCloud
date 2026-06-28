import { Router } from 'express';
import { fileController } from '../controllers/file.controller';
import { authenticate } from '../middleware/auth.middleware';
import { upload } from '../config/multer';

const router = Router();

// All file routes require authentication
router.use(authenticate);

router.get('/', fileController.list);
router.post('/upload', upload.array('files', 50), fileController.upload);
router.get('/:id', fileController.get);
router.get('/:id/download', fileController.download);
router.patch('/:id/rename', fileController.rename);
router.patch('/:id/move', fileController.move);
router.delete('/:id', fileController.remove);

export default router;
