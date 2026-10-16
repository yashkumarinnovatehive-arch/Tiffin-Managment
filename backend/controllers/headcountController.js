import Headcount from '../models/Headcount.js';
import Vendor from '../models/Vendor.js';

export const submitHeadcount = async (req, res) => {
  try {
    const { officeId, vendorId, date, mealType, totalEmployees, confirmedMeals, cancelledMeals } = req.body;
    if (!officeId || !vendorId || !date || !mealType) return res.status(400).json({ success: false, message: 'Required fields missing' });
    const d = new Date(date); d.setHours(0,0,0,0);
    const existing = await Headcount.findOne({ officeId, vendorId, date: d, mealType });
    if (existing) { existing.totalEmployees = totalEmployees || existing.totalEmployees; existing.confirmedMeals = confirmedMeals !== undefined ? confirmedMeals : existing.confirmedMeals; existing.cancelledMeals = cancelledMeals !== undefined ? cancelledMeals : existing.cancelledMeals; existing.finalCount = (confirmedMeals !== undefined ? confirmedMeals : existing.confirmedMeals); const updated = await existing.save(); return res.json({ success: true, message: 'Headcount updated', data: updated }); }
    const finalCount = confirmedMeals || 0;
    const headcount = await Headcount.create({ officeId, vendorId, date: d, mealType, totalEmployees: totalEmployees || 0, confirmedMeals: confirmedMeals || 0, cancelledMeals: cancelledMeals || 0, finalCount });
    res.status(201).json({ success: true, message: 'Headcount submitted', data: headcount });
  } catch (error) { res.status(500).json({ success: false, message: 'Failed to submit headcount', error: process.env.NODE_ENV === 'development' ? error.message : undefined }); }
};

export const getDailyHeadcount = async (req, res) => {
  try {
    const filter = {};
    if (req.query.officeId) filter.officeId = req.query.officeId;
    if (req.query.vendorId) filter.vendorId = req.query.vendorId;
    if (req.query.date) { const d = new Date(req.query.date); filter.date = { $gte: new Date(d.setHours(0,0,0,0)), $lte: new Date(d.setHours(23,59,59,999)) }; }
    if (req.query.mealType) filter.mealType = req.query.mealType;
    const headcounts = await Headcount.find(filter).populate('officeId', 'officeName companyName').populate('vendorId', 'vendorName').sort({ date: -1 });
    res.json({ success: true, data: headcounts });
  } catch (error) { res.status(500).json({ success: false, message: 'Failed to fetch headcount' }); }
};

export const getVendorHeadcount = async (req, res) => {
  try {
    const vendor = await Vendor.findOne({ userId: req.user._id });
    if (!vendor) return res.status(404).json({ success: false, message: 'Vendor not found' });
    const filter = { vendorId: vendor._id };
    if (req.query.date) { const d = new Date(req.query.date); filter.date = { $gte: new Date(d.setHours(0,0,0,0)), $lte: new Date(d.setHours(23,59,59,999)) }; }
    const headcounts = await Headcount.find(filter).populate('officeId', 'officeName companyName employeeCount').sort({ date: -1 });
    res.json({ success: true, data: headcounts });
  } catch (error) { res.status(500).json({ success: false, message: 'Failed to fetch headcount' }); }
};

export const updateHeadcount = async (req, res) => {
  try {
    const headcount = await Headcount.findById(req.params.id);
    if (!headcount) return res.status(404).json({ success: false, message: 'Headcount not found' });
    ['totalEmployees','confirmedMeals','cancelledMeals','finalCount'].forEach(f => { if (req.body[f] !== undefined) headcount[f] = req.body[f]; });
    if (req.body.confirmedMeals !== undefined) headcount.finalCount = req.body.confirmedMeals;
    const updated = await headcount.save();
    res.json({ success: true, message: 'Headcount updated', data: updated });
  } catch (error) { res.status(500).json({ success: false, message: 'Failed to update headcount' }); }
};
