import mongoose from 'mongoose';

const subscriptionSchema = new mongoose.Schema(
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
    planName: {
      type: String,
      required: [true, 'Plan name is required'],
      trim: true,
    },
    mealType: {
      type: String,
      enum: ['Breakfast', 'Lunch', 'Dinner', 'Lunch + Dinner', 'All Meals'],
      required: [true, 'Meal type is required'],
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    endDate: {
      type: Date,
      required: [true, 'End date is required'],
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    status: {
      type: String,
      enum: ['Active', 'Paused', 'Cancelled', 'Expired', 'Pending'],
      default: 'Active',
    },
    preferences: {
      type: String,
      trim: true,
      maxlength: [500, 'Preferences cannot exceed 500 characters'],
    },
  },
  {
    timestamps: true,
  }
);

subscriptionSchema.index({ employeeId: 1, status: 1 });
subscriptionSchema.index({ vendorId: 1, status: 1 });
subscriptionSchema.index({ endDate: 1 });

const Subscription = mongoose.model('Subscription', subscriptionSchema);

export default Subscription;
