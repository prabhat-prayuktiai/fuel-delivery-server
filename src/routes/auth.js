const express = require('express');
const router = express.Router();
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const twilioService = require('../services/twilio');

// Send OTP
router.post('/send-otp', async (req, res) => {
  try {
    const { phoneNumber } = req.body;

    // Validate phone number (allow international format)
    const cleanedPhoneNumber = phoneNumber.replace(/\D/g, '');
    if (cleanedPhoneNumber.length < 10 || cleanedPhoneNumber.length > 15) {
      return res.status(400).json({ 
        success: false,
        message: 'Invalid phone number format. Please enter a valid phone number.' 
      });
    }

    // Format phone number for storage (keep only digits)
    const formattedPhoneNumber = cleanedPhoneNumber.slice(-10);

    // Find or create user
    let user = await User.findOne({ phoneNumber: formattedPhoneNumber });
    if (!user) {
      user = new User({ phoneNumber: formattedPhoneNumber });
    }

    // Generate random OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.otp = {
      code: otp,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000) // OTP expires in 10 minutes
    };

    await user.save();

    // Send OTP via Twilio (use international format for sending)
    try {
      await twilioService.sendOTP(phoneNumber, otp);
      console.log(`OTP sent to ${phoneNumber} via Twilio`);
    } catch (twilioError) {
      console.error('Twilio SMS error:', twilioError);
      // Don't expose the OTP in production
      return res.status(500).json({ 
        success: false,
        message: 'Failed to send OTP via SMS. Please try again.',
        error: process.env.NODE_ENV === 'development' ? twilioError.message : undefined
      });
    }

    res.json({ 
      success: true,
      message: 'OTP sent successfully',
      debug: process.env.NODE_ENV === 'development' ? { otp } : undefined
    });
  } catch (error) {
    console.error('Send OTP error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Error sending OTP. Please try again.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Verify OTP
router.post('/verify-otp', async (req, res) => {
  try {
    const { phoneNumber, otp } = req.body;

    if (!phoneNumber || !otp) {
      return res.status(400).json({ 
        success: false,
        message: 'Phone number and OTP are required' 
      });
    }

    // Clean phone number for database lookup
    const cleanedPhoneNumber = phoneNumber.replace(/\D/g, '').slice(-10);

    // Find user
    const user = await User.findOne({ phoneNumber: cleanedPhoneNumber });
    if (!user) {
      return res.status(404).json({ 
        success: false,
        message: 'User not found' 
      });
    }

    // Verify OTP
    if (!user.otp || !user.otp.code || !user.otp.expiresAt) {
      return res.status(400).json({ 
        success: false,
        message: 'No OTP found. Please request a new OTP.' 
      });
    }

    if (user.otp.expiresAt < Date.now()) {
      return res.status(400).json({ 
        success: false,
        message: 'OTP has expired. Please request a new OTP.' 
      });
    }

    if (user.otp.code !== otp) {
      return res.status(400).json({ 
        success: false,
        message: 'Invalid OTP. Please try again.' 
      });
    }

    // Update user verification status
    user.isVerified = true;
    user.otp = undefined; // Clear OTP after successful verification
    await user.save();

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, phoneNumber: user.phoneNumber },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      message: 'OTP verified successfully',
      token,
      user: {
        id: user._id,
        phoneNumber: user.phoneNumber,
        isVerified: user.isVerified
      }
    });
  } catch (error) {
    console.error('Verify OTP error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Error verifying OTP. Please try again.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

module.exports = router; 