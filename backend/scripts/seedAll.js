/**
 * Comprehensive Database Seeder for Reservo - Tiffin Management System
 * Run via: node scripts/seedAll.js
 */

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

import User from '../models/User.js';
import Office from '../models/Office.js';
import Vendor from '../models/Vendor.js';
import Menu from '../models/Menu.js';
import Subscription from '../models/Subscription.js';
import Order from '../models/Order.js';
import Headcount from '../models/Headcount.js';
import Notification from '../models/Notification.js';

const hash = async (pwd) => {
  const salt = await bcrypt.genSalt(10);
  return await bcrypt.hash(pwd, salt);
};

async function seed() {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/tiffin_management';
    console.log(`Connecting to MongoDB at ${mongoUri}...`);
    await mongoose.connect(mongoUri);
    console.log('✅ Connected to MongoDB');

    console.log('Cleaning existing collections...');
    await Promise.all([
      User.deleteMany({}),
      Office.deleteMany({}),
      Vendor.deleteMany({}),
      Menu.deleteMany({}),
      Subscription.deleteMany({}),
      Order.deleteMany({}),
      Headcount.deleteMany({}),
      Notification.deleteMany({}),
    ]);
    console.log('Cleared existing data.');

    // 1. Create Offices
    const office1 = await Office.create({
      officeName: 'Thoughtpad Infotech - HQ',
      companyName: 'Thoughtpad Infotech Pvt Ltd',
      address: 'Cyber City, Tower B, Level 4, Hinjewadi Phase 1',
      city: 'Pune',
      contactPerson: 'Priya Sharma (HR Operations)',
      contactEmail: 'hr@thoughtpad.com',
      contactPhone: '9876543210',
      employeeCount: 50,
      isActive: true,
    });

    const office2 = await Office.create({
      officeName: 'TechNova Solutions',
      companyName: 'TechNova Global Corp',
      address: 'Quadron Business Park, Phase 2',
      city: 'Pune',
      contactPerson: 'Rajesh Verma (Admin Manager)',
      contactEmail: 'admin@technova.com',
      contactPhone: '9876543211',
      employeeCount: 35,
      isActive: true,
    });
    console.log('✅ Offices created');

    // 2. Create Users (User model pre-save hook handles password hashing)
    const defaultPassword = 'Password@123';
    const hashedPassword = defaultPassword;
    const adminHashedPassword = 'Admin@1234';

    const admin = await User.create({
      name: 'System Admin',
      email: 'admin@reservo.com',
      phone: '9000000000',
      password: adminHashedPassword,
      role: 'Admin',
      isActive: true,
    });

    const vendorUser1 = await User.create({
      name: 'Ramesh Joshi (Annapurna)',
      email: 'vendor@reservo.com',
      phone: '9000000001',
      password: hashedPassword,
      role: 'Vendor',
      isActive: true,
    });

    const vendorUser2 = await User.create({
      name: 'Sunil Shinde (Swadist)',
      email: 'swadist@reservo.com',
      phone: '9000000002',
      password: hashedPassword,
      role: 'Vendor',
      isActive: true,
    });

    const employee1 = await User.create({
      name: 'Yash Sharma',
      email: 'employee@reservo.com',
      phone: '9000000003',
      password: hashedPassword,
      role: 'Employee',
      office: office1._id,
      address: 'Flat 402, Green Glen Layout, Pune',
      isActive: true,
    });

    const employee2 = await User.create({
      name: 'Sneha Patel',
      email: 'sneha@reservo.com',
      phone: '9000000004',
      password: hashedPassword,
      role: 'Employee',
      office: office1._id,
      address: 'Silver Oak Residency, Hinjewadi, Pune',
      isActive: true,
    });

    const employee3 = await User.create({
      name: 'Amit Deshmukh',
      email: 'amit@reservo.com',
      phone: '9000000005',
      password: hashedPassword,
      role: 'Employee',
      office: office2._id,
      address: 'Blue Ridge Town, Pune',
      isActive: true,
    });
    console.log('✅ Users created');

    // 3. Create Vendors
    const vendor1 = await Vendor.create({
      userId: vendorUser1._id,
      vendorName: 'Annapurna Tiffin Services',
      ownerName: 'Ramesh Joshi',
      email: 'vendor@reservo.com',
      phone: '9000000001',
      address: 'Shop 14, Food Plaza, Hinjewadi Phase 1, Pune',
      serviceArea: ['Thoughtpad Infotech - HQ', 'TechNova Solutions'],
      description: 'Home-style authentic Indian meals made with fresh organic produce and less oil. Healthy, wholesome, and delicious.',
      cuisineType: ['North Indian', 'Gujarati', 'Diet Thali'],
      rating: 4.8,
      isApproved: true,
      isActive: true,
    });

    const vendor2 = await Vendor.create({
      userId: vendorUser2._id,
      vendorName: 'Swadist Mess & Catering',
      ownerName: 'Sunil Shinde',
      email: 'swadist@reservo.com',
      phone: '9000000002',
      address: 'Near IT Park Gate 2, Hinjewadi Phase 2, Pune',
      serviceArea: ['Thoughtpad Infotech - HQ'],
      description: 'Authentic Maharashtrian and South Indian delights. Famous for Pithla Bhakri and Special Mini Thalis.',
      cuisineType: ['Maharashtrian', 'South Indian'],
      rating: 4.6,
      isApproved: true,
      isActive: true,
    });
    console.log('✅ Vendors created');

    // 4. Create Menus (Today and Tomorrow)
    const today = new Date();
    today.setHours(12, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    await Menu.create([
      {
        vendorId: vendor1._id,
        date: today,
        mealType: 'Lunch',
        items: ['Paneer Butter Masala', 'Dal Tadka', '3 Butter Rotis', 'Jeera Rice', 'Kachumber Salad', 'Gulab Jamun'],
        price: 130,
        description: 'Deluxe North Indian Executive Thali with sweet treat.',
        isAvailable: true,
      },
      {
        vendorId: vendor1._id,
        date: today,
        mealType: 'Dinner',
        items: ['Mix Veg Handi', 'Moong Dal Khichdi', 'Kadhi', '2 Phulkas', 'Papad', 'Pickle'],
        price: 110,
        description: 'Light, comforting home-style dinner.',
        isAvailable: true,
      },
      {
        vendorId: vendor1._id,
        date: tomorrow,
        mealType: 'Lunch',
        items: ['Chole Masala', 'Puri / Bhature (4 pcs)', 'Pulao', 'Boondi Raita', 'Sweet Lassi'],
        price: 140,
        description: 'Special Punjabi Lunch Fiesta.',
        isAvailable: true,
      },
      {
        vendorId: vendor2._id,
        date: today,
        mealType: 'Lunch',
        items: ['Zunka Bhakar (2 Jowar Bhakri)', 'Thecha', 'Varan Bhat with Ghee', 'Solkadhi'],
        price: 120,
        description: 'Traditional Gavran Maharashtrian Thali.',
        isAvailable: true,
      },
      {
        vendorId: vendor2._id,
        date: today,
        mealType: 'Breakfast',
        items: ['Kanda Poha', 'Upma', 'Filter Coffee / Masala Chai'],
        price: 60,
        description: 'Fresh warm breakfast combo.',
        isAvailable: true,
      },
    ]);
    console.log('✅ Menus created');

    // 5. Create Subscription for Employee 1
    const subStartDate = new Date();
    subStartDate.setDate(subStartDate.getDate() - 5);
    const subEndDate = new Date();
    subEndDate.setDate(subEndDate.getDate() + 25);

    const subscription = await Subscription.create({
      employeeId: employee1._id,
      vendorId: vendor1._id,
      planName: 'Monthly Deluxe Executive Plan',
      mealType: 'Lunch',
      startDate: subStartDate,
      endDate: subEndDate,
      price: 3200,
      status: 'Active',
      preferences: 'Less spicy, no onion in salad',
    });
    console.log('✅ Subscription created');

    // 6. Create Orders
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    await Order.create([
      {
        employeeId: employee1._id,
        vendorId: vendor1._id,
        subscriptionId: subscription._id,
        officeId: office1._id,
        date: yesterday,
        mealType: 'Lunch',
        items: ['Paneer Tikka Masala', 'Dal Makhani', '3 Rotis', 'Rice', 'Salad'],
        quantity: 1,
        price: 130,
        status: 'Delivered',
        deliveryStatus: 'Delivered',
      },
      {
        employeeId: employee1._id,
        vendorId: vendor1._id,
        subscriptionId: subscription._id,
        officeId: office1._id,
        date: today,
        mealType: 'Lunch',
        items: ['Paneer Butter Masala', 'Dal Tadka', '3 Butter Rotis', 'Jeera Rice', 'Gulab Jamun'],
        quantity: 1,
        price: 130,
        status: 'Confirmed',
        deliveryStatus: 'Pending',
      },
      {
        employeeId: employee2._id,
        vendorId: vendor1._id,
        officeId: office1._id,
        date: today,
        mealType: 'Lunch',
        items: ['Paneer Butter Masala', 'Dal Tadka', '3 Butter Rotis', 'Jeera Rice'],
        quantity: 1,
        price: 130,
        status: 'Preparing',
        deliveryStatus: 'Pending',
      },
      {
        employeeId: employee3._id,
        vendorId: vendor2._id,
        officeId: office2._id,
        date: today,
        mealType: 'Lunch',
        items: ['Zunka Bhakar', 'Thecha', 'Varan Bhat'],
        quantity: 1,
        price: 120,
        status: 'Pending',
        deliveryStatus: 'Pending',
      },
    ]);
    console.log('✅ Sample Orders created');

    // 7. Create Headcount for today
    await Headcount.create([
      {
        officeId: office1._id,
        vendorId: vendor1._id,
        date: today,
        mealType: 'Lunch',
        totalEmployees: 50,
        confirmedMeals: 42,
        cancelledMeals: 8,
        finalCount: 42,
      },
      {
        officeId: office2._id,
        vendorId: vendor2._id,
        date: today,
        mealType: 'Lunch',
        totalEmployees: 35,
        confirmedMeals: 28,
        cancelledMeals: 7,
        finalCount: 28,
      },
    ]);
    console.log('✅ Headcounts created');

    // 8. Create Notifications
    await Notification.create([
      {
        userId: employee1._id,
        title: 'Order Confirmed',
        message: 'Your lunch order for today has been confirmed by Annapurna Tiffin Services.',
        type: 'order',
        isRead: false,
      },
      {
        userId: employee1._id,
        title: 'Monthly Subscription Active',
        message: 'Your Monthly Deluxe Executive Plan is active until ' + subEndDate.toLocaleDateString(),
        type: 'subscription',
        isRead: true,
      },
      {
        userId: admin._id,
        title: 'System Initialized',
        message: 'All offices, vendors, and initial menu schedules have been populated.',
        type: 'system',
        isRead: false,
      },
      {
        userId: vendorUser1._id,
        title: '42 Lunch Meals Confirmed',
        message: 'Today headcount for Thoughtpad Infotech - HQ is 42 confirmed meals.',
        type: 'info',
        isRead: false,
      },
    ]);
    console.log('✅ Notifications created');

    console.log('\n======================================================');
    console.log('🎉 RESERVO DEMO DATA SEEDED SUCCESSFULLY!');
    console.log('======================================================');
    console.log('Ready-to-use Login Credentials:');
    console.log('──────────────────────────────────────────────────────');
    console.log('1. Admin:');
    console.log('   Email    : admin@reservo.com');
    console.log('   Password : Admin@1234');
    console.log('──────────────────────────────────────────────────────');
    console.log('2. Vendor (Annapurna Tiffin Services):');
    console.log('   Email    : vendor@reservo.com');
    console.log('   Password : Password@123');
    console.log('──────────────────────────────────────────────────────');
    console.log('3. Vendor (Swadist Mess):');
    console.log('   Email    : swadist@reservo.com');
    console.log('   Password : Password@123');
    console.log('──────────────────────────────────────────────────────');
    console.log('4. Employee (Thoughtpad Infotech):');
    console.log('   Email    : employee@reservo.com');
    console.log('   Password : Password@123');
    console.log('──────────────────────────────────────────────────────');
    console.log('5. Employee 2:');
    console.log('   Email    : sneha@reservo.com');
    console.log('   Password : Password@123');
    console.log('======================================================\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

seed();
