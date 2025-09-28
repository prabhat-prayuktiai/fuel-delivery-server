const mongoose = require('mongoose');

const fuelPriceSchema = new mongoose.Schema({
  fuelType: {
    type: String,
    required: true,
    enum: ['petrol', 'diesel', 'cng']
  },
  price: {
    type: Number,
    required: true
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  },
  isActive: {
    type: Boolean,
    default: true
  },
  region: {
    type: String,
    required: true
  },
  tax: {
    type: Number,
    required: true
  },
  deliveryCharge: {
    type: Number,
    required: true
  }
});

const FuelPrice = mongoose.model('FuelPrice', fuelPriceSchema);

module.exports = FuelPrice; 