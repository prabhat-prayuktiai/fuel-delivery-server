const express = require('express');
const router = express.Router();
const FuelPrice = require('../models/FuelPrice');
const { protect, restrictTo } = require('../middleware/auth');

// Get all fuel prices
router.get('/', async (req, res) => {
  try {
    const fuelPrices = await FuelPrice.find({ isActive: true });
    res.json(fuelPrices);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get fuel price by type and region
router.get('/:fuelType/:region', async (req, res) => {
  try {
    const { fuelType, region } = req.params;
    const fuelPrice = await FuelPrice.findOne({
      fuelType,
      region,
      isActive: true
    });
    if (!fuelPrice) {
      return res.status(404).json({ message: 'Fuel price not found' });
    }
    res.json(fuelPrice);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update fuel price (admin only)
router.patch('/:id', protect, restrictTo('admin'), async (req, res) => {
  try {
    const fuelPrice = await FuelPrice.findByIdAndUpdate(
      req.params.id,
      { ...req.body, lastUpdated: Date.now() },
      { new: true }
    );
    if (!fuelPrice) {
      return res.status(404).json({ message: 'Fuel price not found' });
    }
    res.json(fuelPrice);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router; 