import express from 'express';
import { createVendor, getVendors, getAllVendors, getVendorById, getMyVendorProfile, updateVendor, approveVendor, deleteVendor } from '../controllers/vendorController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.get('/', getVendors);
router.get('/me', protect, authorize('Vendor'), getMyVendorProfile);
router.get('/all', protect, authorize('Admin'), getAllVendors);
router.get('/:id', getVendorById);
router.post('/', protect, authorize('Vendor'), createVendor);
router.put('/:id', protect, authorize('Vendor', 'Admin'), updateVendor);
router.put('/:id/approve', protect, authorize('Admin'), approveVendor);
router.delete('/:id', protect, authorize('Admin'), deleteVendor);

export default router;
