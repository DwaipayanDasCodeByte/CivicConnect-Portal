import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './src/models/User.js';

// Load environment variables so we can connect to the database
dotenv.config();

const seedAdmin = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB Connected for Seeding...');

    // Check if an admin already exists to prevent duplicates
    const adminExists = await User.findOne({ email: 'admin@civicportal.com' });

    if (adminExists) {
      console.log('⚠️ Admin user already exists!');
      console.log('Email: admin@civicportal.com | Password: password123');
      process.exit();
    }

    // Create the new Admin User
    const adminUser = new User({
      name: 'City Planner Admin',
      email: 'admin@civicportal.com',
      password: 'password123', // Your User model will automatically hash this!
      role: 'Admin',
    });

    await adminUser.save();
    
    console.log('🎉 Admin user seeded successfully!');
    console.log('-----------------------------------');
    console.log('Login Credentials:');
    console.log('Email:    admin@civicportal.com');
    console.log('Password: password123');
    console.log('-----------------------------------');
    
    // Disconnect from the database
    process.exit();
  } catch (error) {
    console.error(`❌ Error: ${error.message}`);
    process.exit(1);
  }
};

// Run the function
seedAdmin();