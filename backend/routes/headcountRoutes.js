import express from 'express';
import { submitHeadcount, getDailyHeadcount, getVendorHeadcount, updateHeadcount } from '../controllers/headcountController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.post('/', protect, submitHeadcount);
router.get('/', protect, getDailyHeadcount);
router.get('/vendor', protect, authorize('Vendor'), getVendorHeadcount);
router.put('/:id', protect, authorize('Admin', 'Vendor'), updateHeadcount);

export default router;
