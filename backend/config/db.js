import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';

let memoryServer = null;

const connectDB = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/tiffin_management';

  // 1. Try local or configured MongoDB first
  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 2000,
    });
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    try {
      fs.writeFileSync(path.resolve('./.current_db_uri'), uri, 'utf-8');
    } catch (_) {}

    mongoose.connection.on('error', (err) => console.error('MongoDB error:', err.message));
    return conn;
  } catch (err) {
    console.log(`ℹ️  Primary MongoDB not reachable (${err.message}). Starting embedded MongoDB...`);
  }

  // 2. Fallback to embedded MongoMemoryServer
  try {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create({
      instance: {
        dbName: 'tiffin_management',
      },
    });

    const baseUri = memoryServer.getUri();
    const memUri = baseUri.endsWith('/') ? `${baseUri}tiffin_management` : `${baseUri}/tiffin_management`;
    const conn = await mongoose.connect(memUri);
    console.log(`✅ Embedded MongoDB Running: ${memUri}`);

    try {
      fs.writeFileSync(path.resolve('./.current_db_uri'), memUri, 'utf-8');
    } catch (_) {}

    // Auto-seed if database is freshly started
    try {
      const User = (await import('../models/User.js')).default;
      const count = await User.countDocuments();
      if (count === 0) {
        const { default: seedAll } = await import('../scripts/seedAllRunner.js');
        await seedAll();
      }
    } catch (sErr) {
      console.warn('Auto-seed notice:', sErr.message);
    }

    return conn;
  } catch (fallbackError) {
    console.error(`❌ Could not start MongoDB: ${fallbackError.message}`);
    process.exit(1);
  }
};

export default connectDB;
