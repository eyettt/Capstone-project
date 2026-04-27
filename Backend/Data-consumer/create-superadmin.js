const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./src/models/User');

const MONGO_URL = 'mongodb://mongoadmin:secret@mongo:27017/energy_platform?authSource=admin';

const createSuperAdmin = async () => {
  const superAdminEmail = 'superadmin@cursen.com'; // Your private super-admin email
  const superAdminPassword = 'superadminpassword'; // Choose a strong password

  try {
    await mongoose.connect(MONGO_URL);
    console.log('✅ Connected to MongoDB...');

    const existingUser = await User.findOne({ email: superAdminEmail });
    if (existingUser) {
        console.warn(`⚠️ A user with the email ${superAdminEmail} already exists.`);
        return;
    }

    const hashedPassword = await bcrypt.hash(superAdminPassword, 10);
    const superAdmin = new User({
      email: superAdminEmail,
      password: hashedPassword,
      role: 'SuperAdmin',
      // This user has no 'organization' field
    });

    await superAdmin.save();
    console.log('✅ Super Admin user created successfully!');
    console.log(`   Email: ${superAdminEmail}`);
    console.log(`   Password: ${superAdminPassword}`);

  } catch (error) {
    console.error('🔥 Error creating Super Admin:', error);
  } finally {
    await mongoose.disconnect();
    console.log('✅ Disconnected from MongoDB.');
  }
};

createSuperAdmin();