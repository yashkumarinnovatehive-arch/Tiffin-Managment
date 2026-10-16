import Order from '../models/Order.js';
import Vendor from '../models/Vendor.js';
import Notification from '../models/Notification.js';

export const createOrder = async (req, res) => {
  try {
    const { vendorId, subscriptionId, officeId, date, mealType, items, quantity, price } = req.body;
    if (!vendorId || !date || !mealType || !price) return res.status(400).json({ success: false, message: 'Required fields missing' });
    const order = await Order.create({ employeeId: req.user._id, vendorId, subscriptionId, officeId: officeId || req.user.office, date, mealType, items: items || [], quantity: quantity || 1, price, status: 'Pending' });
    res.status(201).json({ success: true, message: 'Order placed', data: order });
  } catch (error) { res.status(500).json({ success: false, message: 'Failed to create order' }); }
};

export const getMyOrders = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const filter = { employeeId: req.user._id };
    if (req.query.status) filter.status = req.query.status;
    if (req.query.date) { const d = new Date(req.query.date); filter.date = { $gte: new Date(d.setHours(0,0,0,0)), $lte: new Date(d.setHours(23,59,59,999)) }; }
    const total = await Order.countDocuments(filter);
    const orders = await Order.find(filter).populate('vendorId', 'vendorName').skip(skip).limit(limit).sort({ date: -1, createdAt: -1 });
    res.json({ success: true, data: orders, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) { res.status(500).json({ success: false, message: 'Failed to fetch orders' }); }
};

export const getVendorOrders = async (req, res) => {
  try {
    const vendor = await Vendor.findOne({ userId: req.user._id });
    if (!vendor) return res.status(404).json({ success: false, message: 'Vendor not found' });
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;
    const filter = { vendorId: vendor._id };
    if (req.query.status) filter.status = req.query.status;
    if (req.query.date) { const d = new Date(req.query.date); filter.date = { $gte: new Date(d.setHours(0,0,0,0)), $lte: new Date(d.setHours(23,59,59,999)) }; }
    const total = await Order.countDocuments(filter);
    const orders = await Order.find(filter).populate('employeeId', 'name email phone').populate('officeId', 'officeName').skip(skip).limit(limit).sort({ date: -1 });
    res.json({ success: true, data: orders, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) { res.status(500).json({ success: false, message: 'Failed to fetch orders' }); }
};

export const getAllOrders = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.date) { const d = new Date(req.query.date); filter.date = { $gte: new Date(d.setHours(0,0,0,0)), $lte: new Date(d.setHours(23,59,59,999)) }; }
    const total = await Order.countDocuments(filter);
    const orders = await Order.find(filter).populate('employeeId', 'name email').populate('vendorId', 'vendorName').populate('officeId', 'officeName').skip(skip).limit(limit).sort({ date: -1 });
    res.json({ success: true, data: orders, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) { res.status(500).json({ success: false, message: 'Failed to fetch orders' }); }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    const { status, deliveryStatus } = req.body;
    if (status) { if (!['Pending','Confirmed','Preparing','Ready','Delivered','Cancelled'].includes(status)) return res.status(400).json({ success: false, message: 'Invalid status' }); order.status = status; }
    if (deliveryStatus) { if (!['Pending','In Transit','Delivered'].includes(deliveryStatus)) return res.status(400).json({ success: false, message: 'Invalid delivery status' }); order.deliveryStatus = deliveryStatus; }
    await order.save();
    await Notification.create({ userId: order.employeeId, title: 'Order Update', message: `Your order status: ${order.status}`, type: 'order' });
    res.json({ success: true, message: 'Order updated', data: order });
  } catch (error) { res.status(500).json({ success: false, message: 'Failed to update order' }); }
};
