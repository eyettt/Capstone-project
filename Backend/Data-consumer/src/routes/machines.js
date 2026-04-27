// in Backend/Data-consumer/src/routes/machines.js

const express = require('express');
const { protect, isAdmin, isOperatorOrAdmin, canViewData } = require('../middleware/authMiddleware');
const Organization = require('../models/Organization');
const Machine = require('../models/Machine');
const User = require('../models/User');

const router = express.Router();

// GET /api/machines - Get all machines for the logged-in user's organization
router.get('/', protect, canViewData, async (req, res) => {
    try {
        // --- START DEBUG LOGS ---
        console.log("--- [ machines.js ] Attempting to fetch machines for userId:", req.user.userId);

        const user = await User.findById(req.user.userId);
        if (!user) {
            console.error("--- [ machines.js ] ❌ FAILURE: User not found in database for ID:", req.user.userId);
            return res.status(404).json({ error: 'User associated with token not found.' });
        }
        console.log("--- [ machines.js ] ✅ SUCCESS: Found user. Organization ID is:", user.organization);

        const org = await Organization.findById(user.organization);
        if (!org) {
            console.error("--- [ machines.js ] ❌ FAILURE: Organization not found for ID:", user.organization);
            return res.status(404).json({ error: 'Organization not found.' });
        }
        console.log("--- [ machines.js ] ✅ SUCCESS: Found organization:", org.name);

        if (!org.machines || org.machines.length === 0) {
            console.warn("--- [ machines.js ] ⚠️ WARNING: The 'machines' array in this organization is empty or missing.");
            return res.status(200).json([]); // Return empty array if no machines are listed
        }
        console.log("--- [ machines.js ] ✅ SUCCESS: Organization has machine IDs to find:", org.machines);
        
        const machines = await Machine.find({ 'machineId': { $in: org.machines } });
        console.log("--- [ machines.js ] ✅ SUCCESS: MongoDB query found", machines.length, "matching machine documents.");
        // --- END DEBUG LOGS ---
        
        res.status(200).json(machines);

    } catch (error) {
        console.error("--- [ machines.js ] 🔥 CRITICAL ERROR during fetch:", error);
        res.status(500).json({ error: 'Failed to retrieve machine list due to a server error.' });
    }
});

// The PUT route remains the same
router.put('/:machineId', protect, isAdmin, async (req, res) => {
    try {
        const { displayName } = req.body;
        const machine = await Machine.findOneAndUpdate(
            { machineId: req.params.machineId },
            { displayName: displayName },
            { new: true, upsert: true }
        );
        res.status(200).json(machine);
    } catch (error) {
        res.status(500).json({ error: 'Failed to update machine alias.' });
    }
});

module.exports = router;