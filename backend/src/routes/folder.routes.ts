import { Router } from 'express';
import { folderController } from '../controllers/folder.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// All folder routes require authentication
router.use(authenticate);

router.get('/', folderController.list);
router.post('/', folderController.create);
router.get('/:id', folderController.get);
router.get('/:id/breadcrumb', folderController.breadcrumb);
router.patch('/:id/rename', folderController.rename);
router.patch('/:id/move', folderController.move);
router.delete('/:id', folderController.remove);

export default router;
