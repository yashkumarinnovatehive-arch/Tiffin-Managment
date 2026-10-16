import express from 'express';
import { getUserProfile, updateUserProfile, getAllUsers, getUserById, toggleUserStatus, deleteUser } from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.get('/profile', protect, getUserProfile);
router.put('/profile', protect, updateUserProfile);
router.get('/', protect, authorize('Admin'), getAllUsers);
router.get('/:id', protect, authorize('Admin'), getUserById);
router.put('/:id/toggle-status', protect, authorize('Admin'), toggleUserStatus);
router.delete('/:id', protect, authorize('Admin'), deleteUser);

export default router;
