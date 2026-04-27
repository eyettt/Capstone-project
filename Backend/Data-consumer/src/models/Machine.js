const mongoose = require('mongoose');

const MachineSchema = new mongoose.Schema({
  // The unique ID from the firmware (e.g., "motor_1")
  machineId: { 
    type: String, 
    required: true, 
    unique: true 
  },
  // The friendly, human-readable name (e.g., "Main Workshop Compressor")
  displayName: { 
    type: String, 
    default: '' 
  },
});

module.exports = mongoose.model('Machine', MachineSchema);