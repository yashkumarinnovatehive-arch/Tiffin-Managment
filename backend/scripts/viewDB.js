import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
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

async function view() {
  let uri = process.argv[2];

  if (!uri && fs.existsSync(path.resolve('./.current_db_uri'))) {
    uri = fs.readFileSync(path.resolve('./.current_db_uri'), 'utf-8').trim();
  }

  if (!uri) {
    uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/tiffin_management';
  }

  console.log(`Connecting to database at: ${uri}`);
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 3000 });

  console.log('\n==============================================');
  console.log('📊 RESERVO DATABASE OVERVIEW');
  console.log('==============================================\n');

  const [users, offices, vendors, menus, subs, orders, headcounts, notifs] = await Promise.all([
    User.find({}, 'name email role phone'),
    Office.find({}, 'officeName city contactPerson employeeCount'),
    Vendor.find({}, 'vendorName ownerName phone rating isApproved'),
    Menu.find({}, 'mealType price items date'),
    Subscription.find({}, 'planName mealType price status').populate('employeeId', 'name').populate('vendorId', 'vendorName'),
    Order.find({}, 'mealType price status date').populate('employeeId', 'name').populate('vendorId', 'vendorName'),
    Headcount.find({}, 'mealType totalEmployees confirmedMeals finalCount').populate('officeId', 'officeName'),
    Notification.find({}, 'title message type isRead').populate('userId', 'name email'),
  ]);

  console.log(`👥 USERS (${users.length}):`);
  console.table(users.map(u => ({ Name: u.name, Email: u.email, Role: u.role, Phone: u.phone })));

  console.log(`\n🏢 OFFICES (${offices.length}):`);
  console.table(offices.map(o => ({ Office: o.officeName, City: o.city, Contact: o.contactPerson, Employees: o.employeeCount })));

  console.log(`\n🍳 VENDORS (${vendors.length}):`);
  console.table(vendors.map(v => ({ Vendor: v.vendorName, Owner: v.ownerName, Phone: v.phone, Rating: v.rating, Approved: v.isApproved })));

  console.log(`\n📋 MENUS (${menus.length}):`);
  console.table(menus.map(m => ({ Meal: m.mealType, Price: `₹${m.price}`, Items: m.items.join(', ') })));

  console.log(`\n💳 SUBSCRIPTIONS (${subs.length}):`);
  console.table(subs.map(s => ({ User: s.employeeId?.name, Vendor: s.vendorId?.vendorName, Plan: s.planName, Status: s.status, Price: `₹${s.price}` })));

  console.log(`\n📦 ORDERS (${orders.length}):`);
  console.table(orders.map(o => ({ User: o.employeeId?.name, Vendor: o.vendorId?.vendorName, Meal: o.mealType, Price: `₹${o.price}`, Status: o.status })));

  console.log(`\n👥 HEADCOUNTS (${headcounts.length}):`);
  console.table(headcounts.map(h => ({ Office: h.officeId?.officeName, Meal: h.mealType, Total: h.totalEmployees, Confirmed: h.confirmedMeals, Final: h.finalCount })));

  console.log(`\n🔔 NOTIFICATIONS (${notifs.length}):`);
  console.table(notifs.map(n => ({ User: n.userId?.name, Title: n.title, Message: n.message, Read: n.isRead })));

  console.log('==============================================\n');
  process.exit(0);
}

view().catch(err => {
  console.error('Error viewing DB:', err.message);
  process.exit(1);
});
