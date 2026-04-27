const mongoose = require('mongoose');

const OrganizationSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  machines: [{ type: String }] // An array of machineId strings
});

module.exports = mongoose.model('Organization', OrganizationSchema);