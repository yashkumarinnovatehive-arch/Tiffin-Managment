import User from '../models/User.js';
import Vendor from '../models/Vendor.js';
import Office from '../models/Office.js';
import Subscription from '../models/Subscription.js';
import Order from '../models/Order.js';
import Headcount from '../models/Headcount.js';

export const getDashboardStats = async (req, res) => {
  try {
    const today = new Date(); today.setHours(0,0,0,0);
    const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);
    const [totalEmployees, totalVendors, activeSubscriptions, todaysOrders, pendingApprovals, totalOffices] = await Promise.all([
      User.countDocuments({ role: 'Employee', isActive: true }),
      Vendor.countDocuments({ isActive: true }),
      Subscription.countDocuments({ status: 'Active' }),
      Order.countDocuments({ date: { $gte: today, $lt: tomorrow } }),
      Vendor.countDocuments({ isApproved: false }),
      Office.countDocuments({ isActive: true })
    ]);
    const todaysMeals = await Order.aggregate([
      { $match: { date: { $gte: today, $lt: tomorrow } } },
      { $group: { _id: '$mealType', count: { $sum: '$quantity' } } }
    ]);
    const monthlyOrders = await Order.aggregate([
      { $match: { date: { $gte: new Date(today.getFullYear(), today.getMonth(), 1) } } },
      { $group: { _id: { $dayOfMonth: '$date' }, count: { $sum: 1 }, revenue: { $sum: '$price' } } },
      { $sort: { '_id': 1 } }
    ]);
    res.json({ success: true, data: { totalEmployees, totalVendors, activeSubscriptions, todaysOrders, pendingApprovals, totalOffices, todaysMeals, monthlyOrders } });
  } catch (error) { res.status(500).json({ success: false, message: 'Failed to fetch dashboard stats' }); }
};

export const createOffice = async (req, res) => {
  try {
    const office = await Office.create(req.body);
    res.status(201).json({ success: true, message: 'Office created', data: office });
  } catch (error) { res.status(500).json({ success: false, message: 'Failed to create office', error: process.env.NODE_ENV === 'development' ? error.message : undefined }); }
};

export const getOffices = async (req, res) => {
  try {
    const offices = await Office.find({ isActive: true }).sort({ officeName: 1 });
    res.json({ success: true, data: offices });
  } catch (error) { res.status(500).json({ success: false, message: 'Failed to fetch offices' }); }
};

export const updateOffice = async (req, res) => {
  try {
    const office = await Office.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!office) return res.status(404).json({ success: false, message: 'Office not found' });
    res.json({ success: true, message: 'Office updated', data: office });
  } catch (error) { res.status(500).json({ success: false, message: 'Failed to update office' }); }
};

export const deleteOffice = async (req, res) => {
  try {
    const office = await Office.findByIdAndDelete(req.params.id);
    if (!office) return res.status(404).json({ success: false, message: 'Office not found' });
    res.json({ success: true, message: 'Office deleted' });
  } catch (error) { res.status(500).json({ success: false, message: 'Failed to delete office' }); }
};
