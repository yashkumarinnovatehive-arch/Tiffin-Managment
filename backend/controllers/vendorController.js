import Vendor from '../models/Vendor.js';
import Notification from '../models/Notification.js';

export const createVendor = async (req, res) => {
  try {
    const existingVendor = await Vendor.findOne({ userId: req.user._id });
    if (existingVendor) return res.status(400).json({ success: false, message: 'Vendor profile already exists' });
    const vendor = await Vendor.create({ userId: req.user._id, vendorName: req.body.vendorName, ownerName: req.body.ownerName || req.user.name, email: req.body.email || req.user.email, phone: req.body.phone || req.user.phone, address: req.body.address, serviceArea: req.body.serviceArea || [], description: req.body.description || '', cuisineType: req.body.cuisineType || ['North Indian'] });
    res.status(201).json({ success: true, message: 'Vendor profile created. Awaiting admin approval.', data: vendor });
  } catch (error) { res.status(500).json({ success: false, message: 'Failed to create vendor profile' }); }
};

export const getVendors = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const filter = { isApproved: true, isActive: true };
    if (req.query.search) { filter.$or = [{ vendorName: { $regex: req.query.search, $options: 'i' } }, { cuisineType: { $in: [new RegExp(req.query.search, 'i')] } }]; }
    const total = await Vendor.countDocuments(filter);
    const vendors = await Vendor.find(filter).skip(skip).limit(limit).sort({ rating: -1, createdAt: -1 });
    res.json({ success: true, data: vendors, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) { res.status(500).json({ success: false, message: 'Failed to fetch vendors' }); }
};

export const getAllVendors = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const filter = {};
    if (req.query.isApproved !== undefined) filter.isApproved = req.query.isApproved === 'true';
    if (req.query.search) { filter.$or = [{ vendorName: { $regex: req.query.search, $options: 'i' } }, { ownerName: { $regex: req.query.search, $options: 'i' } }]; }
    const total = await Vendor.countDocuments(filter);
    const vendors = await Vendor.find(filter).populate('userId', 'name email').skip(skip).limit(limit).sort({ createdAt: -1 });
    res.json({ success: true, data: vendors, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) { res.status(500).json({ success: false, message: 'Failed to fetch vendors' }); }
};

export const getVendorById = async (req, res) => {
  try {
    const vendor = await Vendor.findById(req.params.id).populate('userId', 'name email');
    if (!vendor) return res.status(404).json({ success: false, message: 'Vendor not found' });
    res.json({ success: true, data: vendor });
  } catch (error) { res.status(500).json({ success: false, message: 'Failed to fetch vendor' }); }
};

export const getMyVendorProfile = async (req, res) => {
  try {
    const vendor = await Vendor.findOne({ userId: req.user._id });
    if (!vendor) return res.status(404).json({ success: false, message: 'Vendor profile not found' });
    res.json({ success: true, data: vendor });
  } catch (error) { res.status(500).json({ success: false, message: 'Failed to fetch vendor profile' }); }
};

export const updateVendor = async (req, res) => {
  try {
    const vendor = await Vendor.findById(req.params.id);
    if (!vendor) return res.status(404).json({ success: false, message: 'Vendor not found' });
    if (vendor.userId.toString() !== req.user._id.toString() && req.user.role !== 'Admin') return res.status(403).json({ success: false, message: 'Not authorized' });
    ['vendorName','ownerName','phone','address','serviceArea','description','cuisineType'].forEach(f => { if (req.body[f] !== undefined) vendor[f] = req.body[f]; });
    const updatedVendor = await vendor.save();
    res.json({ success: true, message: 'Vendor profile updated', data: updatedVendor });
  } catch (error) { res.status(500).json({ success: false, message: 'Failed to update vendor' }); }
};

export const approveVendor = async (req, res) => {
  try {
    const vendor = await Vendor.findById(req.params.id);
    if (!vendor) return res.status(404).json({ success: false, message: 'Vendor not found' });
    vendor.isApproved = req.body.isApproved !== undefined ? req.body.isApproved : true;
    await vendor.save();
    await Notification.create({ userId: vendor.userId, title: vendor.isApproved ? 'Vendor Approved' : 'Vendor Rejected', message: vendor.isApproved ? 'Your vendor profile has been approved!' : 'Your vendor application was rejected.', type: vendor.isApproved ? 'success' : 'warning' });
    res.json({ success: true, message: `Vendor ${vendor.isApproved ? 'approved' : 'rejected'}`, data: vendor });
  } catch (error) { res.status(500).json({ success: false, message: 'Failed to update approval' }); }
};

export const deleteVendor = async (req, res) => {
  try {
    const vendor = await Vendor.findById(req.params.id);
    if (!vendor) return res.status(404).json({ success: false, message: 'Vendor not found' });
    await Vendor.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Vendor deleted' });
  } catch (error) { res.status(500).json({ success: false, message: 'Failed to delete vendor' }); }
};
