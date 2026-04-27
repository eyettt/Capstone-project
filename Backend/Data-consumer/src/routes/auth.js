// backend/Data-consumer/src/routes/auth.js
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto'); // Import for token generation
const User = require('../models/User');
const Organization = require('../models/Organization');
const { protect } = require('../middleware/authMiddleware');
const { sendPasswordResetEmail } = require('../services/emailService');

const router = express.Router();

// This reads the secret from your .env file locally, or from the cloud provider in production.
const JWT_SECRET = process.env.JWT_SECRET;

// --- REGISTRATION ENDPOINT ---
router.post('/register', async (req, res) => {
  const { email, password } = req.body;
  try {
    // NEW: Check if the secret key is loaded
    if (!JWT_SECRET) {
      throw new Error('JWT_SECRET is not defined in environment variables.');
    }
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }
    
    const defaultOrg = await Organization.findOne({ name: 'Default Org' });
    if (!defaultOrg) {
      return res.status(500).json({ error: 'Default organization not found. Please seed the database.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ 
        email, 
        password: hashedPassword, 
        organization: defaultOrg._id 
    });
    await user.save();
    res.status(201).json({ message: 'User registered successfully' });
  } catch (error) {
    console.error("Registration error:", error.message);
    res.status(500).json({ error: 'Server error' });
  }
});

// --- LOGIN ENDPOINT ---
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    // NEW: Check if the secret key is loaded
    if (!JWT_SECRET) {
      throw new Error('JWT_SECRET is not defined in environment variables.');
    }
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    // ✅ ADD THIS LINE to see exactly what is going into the token
    console.log('User object for token payload:', { userId: user._id, role: user.role, orgId: user.organization });

    const token = jwt.sign(
      { userId: user._id, role: user.role, orgId: user.organization },
      JWT_SECRET,
      { expiresIn: '24h' }
    );
        // FIX: Send back a 'user' object along with the token
    res.json({ 
      token, 
      user: {
        _id: user._id,
        email: user.email,
        role: user.role,
        orgId: user.organization,
        themePreference: user.themePreference
      } 
    });
  } catch (error) {
    console.error("Login error:", error.message);
    res.status(500).json({ error: 'Server error' });
  }
});

// --- CHANGE PASSWORD (for logged-in users) ---
router.put('/change-password', protect, async (req, res) => {
    const { oldPassword, newPassword } = req.body;
    if (!oldPassword || !newPassword) {
        return res.status(400).json({ error: 'Please provide old and new passwords.' });
    }
    try {
        const user = await User.findById(req.user.userId);
        if (!user) {
            return res.status(404).json({ error: 'User not found.' });
        }
        const isMatch = await bcrypt.compare(oldPassword, user.password);
        if (!isMatch) {
            return res.status(401).json({ error: 'Invalid credentials. Old password does not match.' });
        }
        user.password = await bcrypt.hash(newPassword, 10);
        await user.save();
        res.status(200).json({ message: 'Password updated successfully.' });
    } catch (error) {
        res.status(500).json({ error: 'Server error while changing password.' });
    }
});

// --- FORGOT PASSWORD ---
router.post('/forgot-password', async (req, res) => {
    try {
        const { email } = req.body;
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(200).json({ message: 'If an account with that email exists, a password reset link has been sent.' });
        }
        const resetToken = crypto.randomBytes(20).toString('hex');
        user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
        user.resetPasswordExpires = Date.now() + 3600000; // 1 hour
        await user.save();
        await sendPasswordResetEmail(user.email, resetToken);
        res.status(200).json({ message: 'If an account with that email exists, a password reset link has been sent.' });
    } catch (error) {
        console.error('🔥 NODEMAILER ERROR:', error); 
        res.status(500).json({ error: 'Server error while processing forgot password request.' });
    }
});

// --- RESET PASSWORD ---
router.post('/reset-password/:token', async (req, res) => {
    try {
        const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');
        const user = await User.findOne({
            resetPasswordToken: hashedToken,
            resetPasswordExpires: { $gt: Date.now() }
        });
        if (!user) {
            return res.status(400).json({ error: 'Password reset token is invalid or has expired.' });
        }
        user.password = await bcrypt.hash(req.body.password, 10);
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;
        await user.save();
        res.status(200).json({ message: 'Password has been successfully reset.' });
    } catch (error) {
        res.status(500).json({ error: 'Server error while resetting password.' });
    }
});

module.exports = router;