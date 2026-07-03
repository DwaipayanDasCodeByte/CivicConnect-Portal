import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './src/models/User.js';

dotenv.config();

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB Connected for Seeding...');

    let adminExists = await User.findOne({ email: 'admin@civicportal.com' });
    if (adminExists) {
      console.log('⚠️ Admin user already exists. Resetting password to the default value.');
      adminExists.password = 'password123';
      await adminExists.save();
      console.log('🔄 Admin password reset successfully.');
      process.exit();
    }

    const adminUser = new User({
      name: 'City Planner Admin',
      email: 'admin@civicportal.com',
      password: 'password123',
      role: 'Admin',
    });

    await adminUser.save();
    console.log('🎉 Admin user seeded successfully!');
    process.exit();
  } catch (error) {
    console.error(`❌ Error: ${error.message}`);
    process.exit(1);
  }
};

seedAdmin();