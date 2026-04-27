const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./src/models/User');
const Organization = require('./src/models/Organization');
const Machine = require('./src/models/Machine');

const MONGO_URL = 'mongodb://mongoadmin:secret@mongo:27017/energy_platform?authSource=admin';

const seedDatabase = async () => {
  try {
    await mongoose.connect(MONGO_URL);
    console.log('Connected to MongoDB for seeding...');

    // Clear existing data to prevent duplicates
    await User.deleteMany({});
    await Organization.deleteMany({});
    await Machine.deleteMany({});
    console.log('Cleared existing users, organizations, and machines.');

    const machineIds = ['motor_1', 'motor_2', 'turbine_1'];

    // Create a default organization with a list of machine IDs
    const defaultOrg = new Organization({ 
        name: 'Default Org',
        machines: machineIds 
    });
    await defaultOrg.save();
    console.log('Created Default Org with test machines.');

    // --- Create a document for each machine ---
    for (const id of machineIds) {
        // We set the initial displayName to be the same as the machineId
        const machine = new Machine({ machineId: id, displayName: id });
        await machine.save();
    }
    console.log('Created individual machine documents.');

    // Create a default admin user linked to this organization
    const adminPassword = await bcrypt.hash('admin123', 10);
    const adminUser = new User({
      email: 'admin@yourapp.com',
      password: adminPassword,
      role: 'Admin',
      organization: defaultOrg._id
    });
    await adminUser.save();
    console.log('Created default admin user (email: admin@yourapp.com, pass: admin123)');

  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB.');
  }
};

seedDatabase();