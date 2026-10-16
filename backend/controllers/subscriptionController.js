import Subscription from '../models/Subscription.js';
import Notification from '../models/Notification.js';
import Vendor from '../models/Vendor.js';

/**
 * @desc    Create a new subscription
 * @route   POST /api/subscriptions
 * @access  Private/Employee
 */
export const createSubscription = async (req, res) => {
  try {
    const { vendorId, planName, mealType, startDate, endDate, price, preferences } = req.body;

    if (!vendorId || !planName || !mealType || !startDate || !endDate || !price) {
      return res.status(400).json({ success: false, message: 'All required fields must be provided' });
    }

    // Validate price is positive
    if (Number(price) <= 0) {
      return res.status(400).json({ success: false, message: 'Price must be greater than 0' });
    }

    // Validate dates
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return res.status(400).json({ success: false, message: 'Invalid date format' });
    }
    if (end <= start) {
      return res.status(400).json({ success: false, message: 'End date must be after start date' });
    }

    // Verify vendor exists
    const vendor = await Vendor.findById(vendorId);
    if (!vendor) {
      return res.status(404).json({ success: false, message: 'Vendor not found' });
    }

    // Check for duplicate active/pending subscription with this vendor
    const activeExists = await Subscription.findOne({
      employeeId: req.user._id,
      vendorId,
      status: { $in: ['Active', 'Pending'] },
    });
    if (activeExists) {
      return res.status(400).json({
        success: false,
        message: 'You already have an active subscription with this vendor',
      });
    }

    const subscription = await Subscription.create({
      employeeId: req.user._id,
      vendorId,
      planName,
      mealType,
      startDate: start,
      endDate: end,
      price: Number(price),
      preferences: preferences || '',
      status: 'Active',
    });

    // Notify vendor
    try {
      await Notification.create({
        userId: vendor.userId,
        title: 'New Subscription',
        message: `${req.user.name} subscribed to ${planName}`,
        type: 'subscription',
      });
    } catch (notifErr) {
      // Don't fail the subscription if notification fails
      console.error('Notification error:', notifErr.message);
    }

    // Return populated subscription
    const populated = await Subscription.findById(subscription._id)
      .populate('vendorId', 'vendorName cuisineType rating');

    res.status(201).json({ success: true, message: 'Subscription created successfully', data: populated });
  } catch (error) {
    console.error('createSubscription error:', error.message);
    res.status(500).json({ success: false, message: 'Failed to create subscription', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
  }
};

/**
 * @desc    Get logged-in employee's subscriptions
 * @route   GET /api/subscriptions/my
 * @access  Private/Employee
 */
export const getMySubscriptions = async (req, res) => {
  try {
    const subs = await Subscription.find({ employeeId: req.user._id })
      .populate('vendorId', 'vendorName cuisineType rating phone address')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: subs });
  } catch (error) {
    console.error('getMySubscriptions error:', error.message);
    res.status(500).json({ success: false, message: 'Failed to fetch subscriptions' });
  }
};

/**
 * @desc    Get vendor's subscriptions
 * @route   GET /api/subscriptions/vendor
 * @access  Private/Vendor
 */
export const getVendorSubscriptions = async (req, res) => {
  try {
    const vendor = await Vendor.findOne({ userId: req.user._id });
    if (!vendor) {
      return res.status(404).json({ success: false, message: 'Vendor profile not found' });
    }
    const subs = await Subscription.find({ vendorId: vendor._id })
      .populate('employeeId', 'name email phone office')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: subs });
  } catch (error) {
    console.error('getVendorSubscriptions error:', error.message);
    res.status(500).json({ success: false, message: 'Failed to fetch subscriptions' });
  }
};

/**
 * @desc    Get all subscriptions (Admin)
 * @route   GET /api/subscriptions/all
 * @access  Private/Admin
 */
export const getAllSubscriptions = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.status) filter.status = req.query.status;

    const total = await Subscription.countDocuments(filter);
    const subs = await Subscription.find(filter)
      .populate('employeeId', 'name email')
      .populate('vendorId', 'vendorName')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: subs,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('getAllSubscriptions error:', error.message);
    res.status(500).json({ success: false, message: 'Failed to fetch subscriptions' });
  }
};

/**
 * @desc    Update subscription status (Pause/Resume/Cancel)
 * @route   PUT /api/subscriptions/:id/status
 * @access  Private (Employee can update own; Vendor can update theirs; Admin unrestricted)
 */
export const updateSubscriptionStatus = async (req, res) => {
  try {
    const sub = await Subscription.findById(req.params.id);
    if (!sub) {
      return res.status(404).json({ success: false, message: 'Subscription not found' });
    }

    const { status } = req.body;
    const allowedStatuses = ['Active', 'Paused', 'Cancelled'];
    if (!status || !allowedStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status. Allowed: Active, Paused, Cancelled' });
    }

    // Authorization: Employee can update their own; Vendor can update subscriptions for their vendor; Admin unrestricted
    const isOwner = sub.employeeId.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'Admin';

    let isVendorOwner = false;
    if (req.user.role === 'Vendor') {
      const vendor = await Vendor.findOne({ userId: req.user._id });
      isVendorOwner = vendor && sub.vendorId.toString() === vendor._id.toString();
    }

    if (!isOwner && !isAdmin && !isVendorOwner) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this subscription' });
    }

    // Prevent updating already cancelled/expired subscriptions
    if (sub.status === 'Cancelled' || sub.status === 'Expired') {
      return res.status(400).json({ success: false, message: `Cannot update a ${sub.status.toLowerCase()} subscription` });
    }

    sub.status = status;
    await sub.save();

    // Notify employee of status change
    try {
      await Notification.create({
        userId: sub.employeeId,
        title: 'Subscription Updated',
        message: `Your subscription "${sub.planName}" has been ${status.toLowerCase()}`,
        type: status === 'Cancelled' ? 'warning' : 'info',
      });
    } catch (notifErr) {
      console.error('Notification error:', notifErr.message);
    }

    res.json({
      success: true,
      message: `Subscription ${status.toLowerCase()} successfully`,
      data: sub,
    });
  } catch (error) {
    console.error('updateSubscriptionStatus error:', error.message);
    res.status(500).json({ success: false, message: 'Failed to update subscription' });
  }
};

/**
 * @desc    Get subscription by ID
 * @route   GET /api/subscriptions/:id
 * @access  Private
 */
export const getSubscriptionById = async (req, res) => {
  try {
    const sub = await Subscription.findById(req.params.id)
      .populate('vendorId', 'vendorName cuisineType rating phone address')
      .populate('employeeId', 'name email phone');

    if (!sub) {
      return res.status(404).json({ success: false, message: 'Subscription not found' });
    }

    // Authorization check
    const isOwner = sub.employeeId._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'Admin';
    let isVendorOwner = false;
    if (req.user.role === 'Vendor') {
      const vendor = await Vendor.findOne({ userId: req.user._id });
      isVendorOwner = vendor && sub.vendorId._id.toString() === vendor._id.toString();
    }

    if (!isOwner && !isAdmin && !isVendorOwner) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this subscription' });
    }

    res.json({ success: true, data: sub });
  } catch (error) {
    console.error('getSubscriptionById error:', error.message);
    res.status(500).json({ success: false, message: 'Failed to fetch subscription' });
  }
};
