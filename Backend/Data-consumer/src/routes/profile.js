// in src/routes/profile.js
const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const User = require('../models/User');
const router = express.Router();

router.put('/theme', protect, async (req, res) => {
    try {
        const { theme } = req.body;
        const user = await User.findById(req.user.userId);
        if (user) {
            user.themePreference = theme;
            const updatedUser = await user.save();
            
            // ✅ FIX: Return the full user object to keep the frontend in sync
            res.status(200).json({
                _id: updatedUser._id,
                email: updatedUser.email,
                role: updatedUser.role,
                themePreference: updatedUser.themePreference,
            });
        } else {
            res.status(404).json({ error: 'User not found.' });
        }
    } catch (error) {
        console.error('🔥 Error updating theme:', error);
        res.status(500).json({ error: 'Server error updating theme.' });
    }
});

module.exports = router;