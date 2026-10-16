import mongoose from 'mongoose';

const menuSchema = new mongoose.Schema(
  {
    vendorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vendor',
      required: [true, 'Vendor ID is required'],
    },
    date: {
      type: Date,
      required: [true, 'Menu date is required'],
    },
    mealType: {
      type: String,
      enum: ['Breakfast', 'Lunch', 'Dinner'],
      required: [true, 'Meal type is required'],
    },
    items: {
      type: [String],
      required: [true, 'At least one item is required'],
      validate: {
        validator: function (v) {
          return v && v.length > 0;
        },
        message: 'Menu must have at least one item',
      },
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

menuSchema.index({ vendorId: 1, date: 1, mealType: 1 });
menuSchema.index({ date: 1, isAvailable: 1 });

const Menu = mongoose.model('Menu', menuSchema);

export default Menu;
