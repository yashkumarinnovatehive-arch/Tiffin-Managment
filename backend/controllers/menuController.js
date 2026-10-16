import Menu from '../models/Menu.js';
import Vendor from '../models/Vendor.js';

export const createMenu = async (req, res) => {
  try {
    const vendor = await Vendor.findOne({ userId: req.user._id });
    if (!vendor) return res.status(404).json({ success: false, message: 'Vendor profile not found' });
    const menu = await Menu.create({ vendorId: vendor._id, date: req.body.date, mealType: req.body.mealType, items: req.body.items, price: req.body.price, description: req.body.description || '', isAvailable: true });
    res.status(201).json({ success: true, message: 'Menu created successfully', data: menu });
  } catch (error) { res.status(500).json({ success: false, message: 'Failed to create menu', error: process.env.NODE_ENV === 'development' ? error.message : undefined }); }
};

export const getMenus = async (req, res) => {
  try {
    const filter = { isAvailable: true };
    if (req.query.vendorId) filter.vendorId = req.query.vendorId;
    if (req.query.date) { const d = new Date(req.query.date); filter.date = { $gte: new Date(d.setHours(0,0,0,0)), $lte: new Date(d.setHours(23,59,59,999)) }; }
    if (req.query.mealType) filter.mealType = req.query.mealType;
    const menus = await Menu.find(filter).populate('vendorId', 'vendorName cuisineType rating').sort({ date: -1, mealType: 1 });
    res.json({ success: true, data: menus });
  } catch (error) { res.status(500).json({ success: false, message: 'Failed to fetch menus' }); }
};

export const getMyMenus = async (req, res) => {
  try {
    const vendor = await Vendor.findOne({ userId: req.user._id });
    if (!vendor) return res.status(404).json({ success: false, message: 'Vendor profile not found' });
    const filter = { vendorId: vendor._id };
    if (req.query.date) { const d = new Date(req.query.date); filter.date = { $gte: new Date(d.setHours(0,0,0,0)), $lte: new Date(d.setHours(23,59,59,999)) }; }
    if (req.query.mealType) filter.mealType = req.query.mealType;
    const menus = await Menu.find(filter).sort({ date: -1, mealType: 1 });
    res.json({ success: true, data: menus });
  } catch (error) { res.status(500).json({ success: false, message: 'Failed to fetch menus' }); }
};

export const getMenuById = async (req, res) => {
  try {
    const menu = await Menu.findById(req.params.id).populate('vendorId', 'vendorName cuisineType');
    if (!menu) return res.status(404).json({ success: false, message: 'Menu not found' });
    res.json({ success: true, data: menu });
  } catch (error) { res.status(500).json({ success: false, message: 'Failed to fetch menu' }); }
};

export const updateMenu = async (req, res) => {
  try {
    const menu = await Menu.findById(req.params.id);
    if (!menu) return res.status(404).json({ success: false, message: 'Menu not found' });
    const vendor = await Vendor.findOne({ userId: req.user._id });
    if (!vendor || (menu.vendorId.toString() !== vendor._id.toString() && req.user.role !== 'Admin')) return res.status(403).json({ success: false, message: 'Not authorized' });
    ['date','mealType','items','price','description','isAvailable'].forEach(f => { if (req.body[f] !== undefined) menu[f] = req.body[f]; });
    const updated = await menu.save();
    res.json({ success: true, message: 'Menu updated', data: updated });
  } catch (error) { res.status(500).json({ success: false, message: 'Failed to update menu' }); }
};

export const deleteMenu = async (req, res) => {
  try {
    const menu = await Menu.findById(req.params.id);
    if (!menu) return res.status(404).json({ success: false, message: 'Menu not found' });
    const vendor = await Vendor.findOne({ userId: req.user._id });
    if (!vendor || (menu.vendorId.toString() !== vendor._id.toString() && req.user.role !== 'Admin')) return res.status(403).json({ success: false, message: 'Not authorized' });
    await Menu.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Menu deleted' });
  } catch (error) { res.status(500).json({ success: false, message: 'Failed to delete menu' }); }
};
