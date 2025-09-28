const mongoose = require('mongoose');
const User = require('../models/User');
const Order = require('../models/Order');
const Driver = require('../models/Driver');
const FuelPrice = require('../models/FuelPrice');
require('dotenv').config();

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Order.deleteMany({});
    await Driver.deleteMany({});
    await FuelPrice.deleteMany({});
    console.log('Cleared existing data');

    // Create test fuel prices
    const fuelPrices = await FuelPrice.insertMany([
      {
        fuelType: 'petrol',
        price: 96.72,
        region: 'Mumbai',
        tax: 30,
        deliveryCharge: 20,
        isActive: true
      },
      {
        fuelType: 'diesel',
        price: 89.62,
        region: 'Mumbai',
        tax: 30,
        deliveryCharge: 20,
        isActive: true
      },
      {
        fuelType: 'cng',
        price: 85,
        region: 'Mumbai',
        tax: 30,
        deliveryCharge: 20,
        isActive: true
      }
    ]);
    console.log('Created test fuel prices');

    // Create test user with fixed OTP
    const testUser = new User({
      phoneNumber: '9876543210',
      isVerified: true,
      role: 'user'
    });
    testUser.otp = {
      code: '123456',
      expiresAt: new Date(Date.now() + 10 * 60 * 1000) // OTP expires in 10 minutes
    };
    await testUser.save();
    console.log('Created test user');

    // Create test driver
    const testDriver = await Driver.create({
      user: testUser._id,
      vehicleDetails: {
        type: 'bike',
        number: 'MH-01-AB-1234',
        capacity: 5
      },
      currentLocation: {
        type: 'Point',
        coordinates: [72.8777, 19.0760] // Mumbai coordinates
      },
      status: 'available',
      rating: 4.5,
      totalDeliveries: 100,
      documents: {
        license: 'valid',
        insurance: 'valid'
      },
      earnings: {
        daily: 1000,
        weekly: 7000,
        monthly: 30000
      }
    });
    console.log('Created test driver');

    // Create test order
    const testOrder = await Order.create({
      user: testUser._id,
      driver: testDriver._id,
      status: 'pending',
      fuelType: 'petrol',
      quantity: 5,
      price: 483.60,
      deliveryAddress: {
        street: '123 Test Street',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400001'
      },
      paymentStatus: 'pending',
      paymentMethod: 'razorpay',
      estimatedDeliveryTime: new Date(Date.now() + 30 * 60 * 1000) // 30 minutes from now
    });
    console.log('Created test order');

    console.log('Database seeded successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase(); 