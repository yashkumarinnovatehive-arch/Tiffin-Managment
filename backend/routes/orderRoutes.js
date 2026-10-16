import express from 'express';
import { createOrder, getMyOrders, getVendorOrders, getAllOrders, updateOrderStatus } from '../controllers/orderController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.post('/', protect, authorize('Employee'), createOrder);
router.get('/my', protect, authorize('Employee'), getMyOrders);
router.get('/vendor', protect, authorize('Vendor'), getVendorOrders);
router.get('/all', protect, authorize('Admin'), getAllOrders);
router.put('/:id/status', protect, authorize('Vendor', 'Admin'), updateOrderStatus);

export default router;
