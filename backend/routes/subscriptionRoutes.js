import express from 'express';
import { createSubscription, getMySubscriptions, getVendorSubscriptions, getAllSubscriptions, updateSubscriptionStatus, getSubscriptionById } from '../controllers/subscriptionController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.post('/', protect, authorize('Employee'), createSubscription);
router.get('/my', protect, authorize('Employee'), getMySubscriptions);
router.get('/vendor', protect, authorize('Vendor'), getVendorSubscriptions);
router.get('/all', protect, authorize('Admin'), getAllSubscriptions);
router.get('/:id', protect, getSubscriptionById);
router.put('/:id/status', protect, updateSubscriptionStatus);

export default router;
