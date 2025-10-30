const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });

const connectDB = require('../src/config/database');
const User = require('../src/models/User');

const EMAIL = process.env.ADMIN_EMAIL || 'admin@evenza.com';
const PASSWORD = process.env.ADMIN_PASSWORD || 'Admin@123';

const createAdmin = async () => {
  try {
    await connectDB();

    const existing = await User.findOne({ email: EMAIL });
    if (existing) {
      // Ensure required fields exist for the schema validators
      existing.role = 'admin';
      existing.password = PASSWORD; // will be hashed by pre-save
      existing.isActive = true;
      existing.fullName = existing.fullName || 'Admin User';
      existing.year = existing.year || '4th Year';
      existing.branch = existing.branch || 'CSE';
      existing.section = existing.section || 'A';
      await existing.save();
      console.log('Existing user updated to admin.');
    } else {
      const admin = new User({
        fullName: 'Admin User',
        email: EMAIL,
        password: PASSWORD,
        year: '4th Year',
        branch: 'CSE',
        section: 'A',
        role: 'admin',
        isActive: true
      });

      await admin.save();
      console.log('Admin user created.');
    }

    console.log('\nADMIN CREDENTIALS');
    console.log(`email: ${EMAIL}`);
    console.log(`password: ${PASSWORD}`);
    console.log('\nConsider changing the password after first login or set ADMIN_EMAIL and ADMIN_PASSWORD in your .env.');
    process.exit(0);
  } catch (error) {
    // Handle known MongoDB error when a database with different case exists
    if (error && error.code === 13297) {
      console.error('\nMongoDB error: a database with a different name case already exists.');
      console.error('This can happen if a database "Evenza" already exists while your MONGODB_URI points to "evenza".');
      console.error('Check your MongoDB databases and either adjust MONGODB_URI in your .env to match the existing DB name or drop/rename the existing DB.');
      console.error('\nCurrent MONGODB_URI from .env:', process.env.MONGODB_URI);
    } else {
      console.error('Failed to create admin:', error);
    }
    process.exit(1);
  }
};

createAdmin();
