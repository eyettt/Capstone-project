const express = require('express');
const bcrypt = require('bcryptjs');
const { protect, isAdmin } = require('../middleware/authMiddleware');
const User = require('../models/User');
const Organization = require('../models/Organization');

const router = express.Router();

// @desc    Get all users for the admin's organization
// @route   GET /api/users
// @access  Private/Admin
router.get('/', protect, isAdmin, async (req, res) => {
    try {
        const adminUser = await User.findById(req.user.userId);
        // Find all users that belong to the same organization as the admin
        const users = await User.find({ organization: adminUser.organization }).select('-password');
        res.status(200).json(users);
    } catch (error) {
        res.status(500).json({ error: 'Failed to retrieve user list.' });
    }
});

// @desc    Create a new user for the admin's organization
// @route   POST /api/users
// @access  Private/Admin
router.post('/', protect, isAdmin, async (req, res) => {
    const { email, password, role } = req.body;
    if (!email || !password || !role) {
        return res.status(400).json({ error: 'Please provide email, password, and role.' });
    }

    try {
        const adminUser = await User.findById(req.user.userId);
        
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ error: 'User with that email already exists.' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = new User({
            email,
            password: hashedPassword,
            role,
            organization: adminUser.organization // Assign to the admin's org
        });

        const createdUser = await user.save();
        res.status(201).json({
            _id: createdUser._id,
            email: createdUser.email,
            role: createdUser.role,
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to create user.' });
    }
});

// @desc    Update a user's role
// @route   PUT /api/users/:id
// @access  Private/Admin
router.put('/:id', protect, isAdmin, async (req, res) => {
    const { role } = req.body;
    try {
        const user = await User.findById(req.params.id);
        if (user) {
            user.role = role || user.role;
            const updatedUser = await user.save();
            res.status(200).json({
                _id: updatedUser._id,
                email: updatedUser.email,
                role: updatedUser.role,
            });
        } else {
            res.status(404).json({ error: 'User not found.' });
        }
    } catch (error) {
        res.status(500).json({ error: 'Failed to update user role.' });
    }
});

// @desc    Delete a user
// @route   DELETE /api/users/:id
// @access  Private/Admin
router.delete('/:id', protect, isAdmin, async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (user) {
            await user.deleteOne();
            res.status(200).json({ message: 'User removed successfully.' });
        } else {
            res.status(404).json({ error: 'User not found.' });
        }
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete user.' });
    }
});

module.exports = router;