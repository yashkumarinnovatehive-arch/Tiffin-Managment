import mongoose from 'mongoose';

const headcountSchema = new mongoose.Schema(
  {
    officeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Office',
      required: [true, 'Office ID is required'],
    },
    vendorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vendor',
      required: [true, 'Vendor ID is required'],
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
    },
    mealType: {
      type: String,
      enum: ['Breakfast', 'Lunch', 'Dinner'],
      required: [true, 'Meal type is required'],
    },
    totalEmployees: {
      type: Number,
      default: 0,
      min: [0, 'Total employees cannot be negative'],
    },
    confirmedMeals: {
      type: Number,
      default: 0,
      min: [0, 'Confirmed meals cannot be negative'],
    },
    cancelledMeals: {
      type: Number,
      default: 0,
      min: [0, 'Cancelled meals cannot be negative'],
    },
    finalCount: {
      type: Number,
      default: 0,
      min: [0, 'Final count cannot be negative'],
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate headcount entries for the same office/vendor/date/meal
headcountSchema.index(
  { officeId: 1, vendorId: 1, date: 1, mealType: 1 },
  { unique: true }
);

const Headcount = mongoose.model('Headcount', headcountSchema);

export default Headcount;
