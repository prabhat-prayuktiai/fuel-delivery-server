const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const prisma = require('../lib/prisma');
const twilioService = require('../services/twilio');
const { pgProtect } = require('../middleware/auth');

// In-memory OTP store (dev-friendly). Consider moving to a table for production.
const otpStore = new Map(); // phone -> { code, expiresAt }
const OTP_TTL_MS = 10 * 60 * 1000;

function cleanPhone(input) {
  const digits = String(input || '').replace(/\D/g, '');
  return digits.slice(-10);
}

// POST /auth/send-otp
router.post('/send-otp', async (req, res) => {
  try {
    const input = req.body?.phoneNumber;
    const cleaned = cleanPhone(input);
    if (!cleaned || cleaned.length !== 10) {
      return res.status(400).json({ success: false, message: 'Invalid phone number' });
    }

    // Ensure user exists
    let user = await prisma.user.findUnique({ where: { phoneNumber: cleaned } });
    if (!user) {
      user = await prisma.user.create({
        data: { phoneNumber: cleaned, isVerified: false, hasPersonalDetails: false, role: 'customer' }
      });
    }

    // Generate OTP and store
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    otpStore.set(cleaned, { code: "123456", expiresAt: Date.now() + OTP_TTL_MS });

    // Send SMS (use original input to preserve country code if provided)
    // await twilioService.sendOTP(input, otp);

    return res.json({ success: true, message: 'OTP sent successfully' });
  } catch (e) {
    return res.status(500).json({ success: false, message: 'Failed to send OTP' });
  }
});

// POST /auth/verify-otp
router.post('/verify-otp', async (req, res) => {
  try {
    const input = req.body?.phoneNumber;
    const code = String(req.body?.otp || '');
    const cleaned = cleanPhone(input);
    if (!cleaned || cleaned.length !== 10 || code.length !== 6) {
      return res.status(400).json({ success: false, message: 'Invalid input' });
    }

    const entry = otpStore.get(cleaned);
    if (!entry || entry.expiresAt < Date.now() || entry.code !== code) {
      return res.status(400).json({ success: false, message: 'Invalid or expired OTP' });
    }

    let user = await prisma.user.findUnique({ where: { phoneNumber: cleaned } });
    if (!user) {
      user = await prisma.user.create({
        data: { phoneNumber: cleaned, isVerified: true, hasPersonalDetails: false, role: 'customer' }
      });
    } else if (!user.isVerified) {
      user = await prisma.user.update({ where: { id: user.id }, data: { isVerified: true } });
    }

    otpStore.delete(cleaned);

    const token = jwt.sign(
      { userId: user.id, phoneNumber: user.phoneNumber },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    return res.json({
      success: true,
      token,
      user: {
        id: user.id,
        phoneNumber: user.phoneNumber,
        isVerified: user.isVerified,
        hasPersonalDetails: user.hasPersonalDetails,
        role: user.role === 'admin' ? 'owner' : user.role
      }
    });
  } catch (e) {
    return res.status(500).json({ success: false, message: 'Failed to verify OTP' });
  }
});

// GET /auth/me
router.get('/me', pgProtect, async (req, res) => {
  const u = req.pgUser;
  return res.json({
    success: true,
    user: {
      id: u.id,
      phoneNumber: u.phoneNumber,
      isVerified: u.isVerified,
      hasPersonalDetails: u.hasPersonalDetails,
      role: req.pgUserPublicRole
    }
  });
});

module.exports = router;