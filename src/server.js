const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const morgan = require('morgan');
const authRoutes = require('./routes/auth');
const { limiter, otpLimiter, corsOptions, securityMiddleware } = require('./middleware/security');
const fuelPriceRoutes = require('./routes/fuelPrices');
const orderRoutes = require('./routes/orders');

// Load environment variables
dotenv.config();

const app = express();

// Security Middleware
app.use(securityMiddleware);

// Dev request logging
if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

// CORS
app.use(cors(corsOptions));

// Body parser
app.use(express.json({ limit: '10kb' })); // Limit body size

// Rate limiting
app.use('/api/', limiter);

// Routes
app.use('/api/auth', authRoutes); // send-otp, verify-otp, me
app.use('/api/fuel-prices', fuelPriceRoutes);
app.use('/api/orders', orderRoutes);

// Apply OTP rate limiter to specific routes
app.use('/api/auth/send-otp', otpLimiter);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});

// Handle unhandled routes
app.all('*', (req, res) => {
  res.status(404).json({
    status: 'fail',
    message: `Can't find ${req.originalUrl} on this server!`
  });
});

const port = process.env.PORT || 5000;

app.listen(port, '0.0.0.0', (err) => {
  if (err) {
    console.error('Error starting server:', err);
    process.exit(1);
  }
  console.log(`Server is running on port ${port}`);
});

// Error handling for uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  process.exit(1);
});

process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err);
  process.exit(1);
}); 