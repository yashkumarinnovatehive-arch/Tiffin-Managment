/**
 * Admin Seed Script for Reservo - Tiffin Management System
 * 
 * Usage:
 *   node scripts/seedAdmin.js
 * 
 * This creates an Admin user if one does not already exist.
 * Run ONCE after setting up MongoDB.
 */

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

// Inline a minimal User schema to avoid import issues when run standalone
const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true, lowercase: true },
  phone: String,
  password: { type: String, select: false },
  role: { type: String, enum: ['Employee', 'Vendor', 'Admin'], default: 'Employee' },
  office: { type: mongoose.Schema.Types.ObjectId, ref: 'Office' },
  address: String,
  profileImage: { type: String, default: '' },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

const User = mongoose.model('User', userSchema);

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@reservo.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Admin@1234';
const ADMIN_NAME = process.env.ADMIN_NAME || 'Reservo Admin';
const ADMIN_PHONE = process.env.ADMIN_PHONE || '9000000000';

async function seedAdmin() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected.');

    const existing = await User.findOne({ email: ADMIN_EMAIL.toLowerCase() });
    if (existing) {
      console.log(`Admin user already exists: ${existing.email}`);
      console.log('If you need to reset the password, delete the user from MongoDB first.');
      process.exit(0);
    }

    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, salt);

    const admin = await User.create({
      name: ADMIN_NAME,
      email: ADMIN_EMAIL.toLowerCase(),
      phone: ADMIN_PHONE,
      password: hashedPassword,
      role: 'Admin',
      isActive: true,
    });

    console.log('\n✅ Admin user created successfully!');
    console.log('─────────────────────────────────────');
    console.log(`  Email   : ${admin.email}`);
    console.log(`  Password: ${ADMIN_PASSWORD}`);
    console.log(`  Role    : ${admin.role}`);
    console.log('─────────────────────────────────────');
    console.log('\n⚠️  Please change the password after first login!\n');

    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exit(1);
  }
}

seedAdmin();
