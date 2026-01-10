const express = require('express');
const router = express.Router();
const prisma = require('../lib/prisma');

// GET /fuel-prices
router.get('/', async (req, res) => {
  try {
    const prices = await prisma.fuelPrice.findMany({
      where: { isActive: true },
      include: { city: true }
    });
    const data = prices.map((p) => ({
      _id: p.id,
      fuelType: p.fuelType,
      price: Number(p.price),
      region: p.city?.name || null,
      tax: 0,
      deliveryCharge: 0
    }));
    return res.json(data);
  } catch (e) {
    return res.status(500).json({ success: false, message: 'Failed to fetch fuel prices' });
  }
});

// GET /fuel-prices/:fuelType/:region  (region == city name)
router.get('/:fuelType/:region', async (req, res) => {
  try {
    const { fuelType, region } = req.params;
    const city = await prisma.city.findFirst({
      where: { name: { equals: region, mode: 'insensitive' } }
    });
    if (!city) {
      return res.status(404).json({ success: false, message: 'City not found' });
    }
    const price = await prisma.fuelPrice.findFirst({
      where: { fuelType, cityId: city.id, isActive: true }
    });
    if (!price) {
      return res.status(404).json({ success: false, message: 'Fuel price not found' });
    }
    return res.json({
      _id: price.id,
      fuelType: price.fuelType,
      price: Number(price.price),
      region: city.name,
      tax: 0,
      deliveryCharge: 0
    });
  } catch (e) {
    return res.status(500).json({ success: false, message: 'Failed to fetch fuel price' });
  }
});

module.exports = router;


