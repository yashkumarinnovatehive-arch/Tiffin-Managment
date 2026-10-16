import express from 'express';
import { createMenu, getMenus, getMyMenus, getMenuById, updateMenu, deleteMenu } from '../controllers/menuController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.get('/', getMenus);
router.get('/my', protect, authorize('Vendor'), getMyMenus);
router.get('/:id', getMenuById);
router.post('/', protect, authorize('Vendor'), createMenu);
router.put('/:id', protect, authorize('Vendor', 'Admin'), updateMenu);
router.delete('/:id', protect, authorize('Vendor', 'Admin'), deleteMenu);

export default router;
