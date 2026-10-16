import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema(
  {
    employeeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Employee ID is required'],
    },
    vendorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vendor',
      required: [true, 'Vendor ID is required'],
    },
    subscriptionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subscription',
    },
    officeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Office',
    },
    date: {
      type: Date,
      required: [true, 'Order date is required'],
    },
    mealType: {
      type: String,
      enum: ['Breakfast', 'Lunch', 'Dinner'],
      required: [true, 'Meal type is required'],
    },
    items: {
      type: [String],
      default: [],
    },
    quantity: {
      type: Number,
      default: 1,
      min: [1, 'Quantity must be at least 1'],
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    status: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Preparing', 'Ready', 'Delivered', 'Cancelled'],
      default: 'Pending',
    },
    deliveryStatus: {
      type: String,
      enum: ['Pending', 'In Transit', 'Delivered'],
      default: 'Pending',
    },
  },
  {
    timestamps: true,
  }
);

orderSchema.index({ employeeId: 1, date: -1 });
orderSchema.index({ vendorId: 1, date: -1 });
orderSchema.index({ date: 1, status: 1 });
orderSchema.index({ officeId: 1, date: 1 });

const Order = mongoose.model('Order', orderSchema);

export default Order;
