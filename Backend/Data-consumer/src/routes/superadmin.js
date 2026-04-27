// in src/routes/superadmin.js
const express = require('express');
const bcrypt = require('bcryptjs');
const { protect, isSuperAdmin } = require('../middleware/authMiddleware');
const User = require('../models/User');
const Organization = require('../models/Organization');
const Machine = require('../models/Machine');

const router = express.Router();

// @desc    Get all organizations
// @route   GET /api/superadmin/organizations
// @access  Private/SuperAdmin
router.get('/organizations', protect, isSuperAdmin, async (req, res) => {
    try {
        const organizations = await Organization.find({});
        res.status(200).json(organizations);
    } catch (error) {
        res.status(500).json({ error: 'Failed to retrieve organizations.' });
    }
});

// @desc    Create a new organization and its first admin user
// @route   POST /api/superadmin/organizations
// @access  Private/SuperAdmin
router.post('/organizations', protect, isSuperAdmin, async (req, res) => {
    const { orgName, adminEmail, adminPassword } = req.body;
    if (!orgName || !adminEmail || !adminPassword) {
        return res.status(400).json({ error: 'Missing required fields.' });
    }

    try {
        // Create the new organization
        const newOrg = new Organization({ name: orgName });
        await newOrg.save();

        // Create the first Admin user for this organization
        const hashedPassword = await bcrypt.hash(adminPassword, 10);
        const adminUser = new User({
            email: adminEmail,
            password: hashedPassword,
            role: 'Admin',
            organization: newOrg._id
        });
        await adminUser.save();
        
        res.status(201).json({ 
            message: 'Organization and Admin user created successfully.',
            organization: newOrg,
        });

    } catch (error) {
        res.status(500).json({ error: 'Failed to create organization.' });
    }
});

// @desc    Get a single organization by ID
// @route   GET /api/superadmin/organizations/:id
// @access  Private/SuperAdmin
router.get('/organizations/:id', protect, isSuperAdmin, async (req, res) => {
    try {
        const organization = await Organization.findById(req.params.id);
        if (!organization) {
            return res.status(404).json({ error: 'Organization not found.' });
        }
        res.status(200).json(organization);
    } catch (error) {
        res.status(500).json({ error: 'Failed to retrieve organization.' });
    }
});

// @desc    Update an organization's machine list
// @route   PUT /api/superadmin/organizations/:id/machines
// @access  Private/SuperAdmin
router.put('/organizations/:id/machines', protect, isSuperAdmin, async (req, res) => {
    const { machines } = req.body; // Expects an array of machineId strings
    try {
        const organization = await Organization.findById(req.params.id);
        if (!organization) {
            return res.status(404).json({ error: 'Organization not found.' });
        }
        
        // Add new machines to the machines collection if they don't exist
        for (const machineId of machines) {
            await Machine.findOneAndUpdate(
                { machineId },
                { machineId, displayName: machineId },
                { upsert: true } // Creates the document if it doesn't exist
            );
        }

        organization.machines = machines;
        await organization.save();
        res.status(200).json(organization);
    } catch (error) {
        res.status(500).json({ error: 'Failed to update machine list.' });
    }
});

module.exports = router;