import express from 'express';
import { getDashboardStats, createOffice, getOffices, updateOffice, deleteOffice } from '../controllers/adminController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

// Public: offices are needed on the Register page (no auth required for GET)
router.get('/offices', getOffices);

// Admin-only routes
router.get('/dashboard', protect, authorize('Admin'), getDashboardStats);
router.post('/offices', protect, authorize('Admin'), createOffice);
router.put('/offices/:id', protect, authorize('Admin'), updateOffice);
router.delete('/offices/:id', protect, authorize('Admin'), deleteOffice);

export default router;
