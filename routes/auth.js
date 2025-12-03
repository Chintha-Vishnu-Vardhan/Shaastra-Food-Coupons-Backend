const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User'); // This now imports the Sequelize model
const { sendOtpEmail } = require('../services/emailService');

// ## REQUEST OTP FOR REGISTRATION ##
router.post('/request-otp', async (req, res) => {
  try {
    const { smail } = req.body;
    const user = await User.findOne({ where: { smail: smail } });
    if (!user) {
      return res.status(404).json({ message: 'This s-mail is not on the approved list.' });
    }
    if (user.password) {
      return res.status(400).json({ message: 'This account has already been registered. Please log in.' });
    }
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.otp = otp;
    user.otpExpiry = Date.now() + 10 * 60 * 1000;
    await user.save();
    await sendOtpEmail(smail, otp);
    res.json({ message: 'OTP has been sent to your s-mail. Please check your inbox.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error processing OTP request.' });
  }
});

// ## VERIFY OTP AND COMPLETE REGISTRATION ##
router.post('/complete-registration', async (req, res) => {
  try {
    const { smail, otp, password } = req.body;
    const user = await User.findOne({ where: { smail: smail } });
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }
    if (user.otp !== otp || user.otpExpiry < Date.now()) {
      return res.status(400).json({ message: 'OTP is invalid or has expired.' });
    }
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);
    user.otp = null;
    user.otpExpiry = null;
    await user.save();
    res.status(201).json({ message: 'Registration successful! You can now log in.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error completing registration.' });
  }
});

// ## LOGIN A USER ##
router.post('/login', async (req, res) => {
  try {
    const { userId, password } = req.body;
    const user = await User.findOne({ where: { userId: userId } });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials.' });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials.' });
    }
    const payload = { user: { id: user.id, userId: user.userId, role: user.role } };
    jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '24h' }, (err, token) => {
      if (err) throw err;
      res.json({ token });
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ## FORGOT PASSWORD - STEP 1 ##
router.post('/forgot-password', async (req, res) => {
  // ... (This logic remains the same, but queries are updated)
  try {
    const { smail } = req.body;
    const user = await User.findOne({ where: { smail } });
    if (user) {
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        user.otp = otp;
        user.otpExpiry = Date.now() + 10 * 60 * 1000;
        await user.save();
        await sendOtpEmail(smail, otp);
    }
    res.json({ message: 'If this email is registered, a password reset OTP has been sent.' });
  } catch (error) {
    res.status(500).json({ message: 'Error processing request.' });
  }
});

// ## FORGOT PASSWORD - STEP 2 ##
router.post('/reset-password', async (req, res) => {
    // ... (This logic remains the same, but queries are updated)
    try {
        const { smail, otp, newPassword } = req.body;
        const user = await User.findOne({ where: { smail } });

        if (!user || user.otp !== otp || user.otpExpiry < Date.now()) {
            return res.status(400).json({ message: 'OTP is invalid or has expired.' });
        }
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(newPassword, salt);
        user.otp = null;
        user.otpExpiry = null;
        await user.save();

        res.json({ message: 'Password has been reset successfully. You can now log in.' });
    } catch (error) {
        res.status(500).json({ message: 'Error resetting password.' });
    }
});


module.exports = router;