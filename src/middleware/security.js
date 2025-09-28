const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');
const hpp = require('hpp');

// Rate limiting
const limiter = rateLimit({
  max: 100, // Limit each IP to 100 requests per windowMs
  windowMs: 60 * 60 * 1000, // 1 hour
  message: 'Too many requests from this IP, please try again in an hour!'
});

// OTP specific rate limiter - increased limit for testing
const otpLimiter = rateLimit({
  max: 10, // Increased from 3 to 10 attempts
  windowMs: 15 * 60 * 1000, // Reduced to 15 minutes
  message: 'Too many OTP requests, please try again in 15 minutes!'
});

// CORS configuration
const corsOptions = {
  origin: ['http://localhost:3000', 'http://localhost:8081', 'http://localhost:5000'],
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
  maxAge: 86400 // 24 hours
};

module.exports = {
  limiter,
  otpLimiter,
  corsOptions,
  securityMiddleware: [
    helmet(), // Set security headers
    mongoSanitize(), // Data sanitization against NoSQL query injection
    xss(), // Data sanitization against XSS
    hpp(), // Prevent parameter pollution
  ]
}; 