// in src/models/User.js
const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { 
    type: String,
    enum: ['SuperAdmin', 'Admin', 'Operator', 'Viewer'],
    default: 'Viewer' },
  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    // ✅ FIX: Make the 'organization' field conditionally required
    required: function() {
      return this.role !== 'SuperAdmin';
    }
  },
  
  // ✅ ADD THESE TWO FIELDS
  resetPasswordToken: { type: String },
  resetPasswordExpires: { type: Date },
  themePreference: { type: String, default: 'darkblue' } // ✅ Add this line

});

module.exports = mongoose.model('User', UserSchema);