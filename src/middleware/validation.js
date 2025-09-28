const validatePaymentRequest = (req, res, next) => {
  const { amount, fuelType, quantity, paymentMethod, deliveryAddress } = req.body;

  // Validate amount
  if (!amount || typeof amount !== 'number' || amount <= 0) {
    return res.status(400).json({
      success: false,
      message: 'Invalid amount. Amount must be a positive number'
    });
  }

  // Validate fuel type
  const validFuelTypes = ['petrol', 'diesel', 'cng'];
  if (!fuelType || !validFuelTypes.includes(fuelType)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid fuel type. Must be one of: petrol, diesel, cng'
    });
  }

  // Validate quantity
  if (!quantity || typeof quantity !== 'number' || quantity <= 0) {
    return res.status(400).json({
      success: false,
      message: 'Invalid quantity. Quantity must be a positive number'
    });
  }

  // Validate payment method
  const validPaymentMethods = ['card', 'direct_upi', 'phonepe', 'cash'];
  if (!paymentMethod || !validPaymentMethods.includes(paymentMethod)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid payment method. Must be one of: card, direct_upi, phonepe, cash'
    });
  }

  // Validate delivery address
  if (!deliveryAddress || typeof deliveryAddress !== 'object') {
    return res.status(400).json({
      success: false,
      message: 'Delivery address is required'
    });
  }

  const requiredAddressFields = ['street', 'city', 'state', 'pincode'];
  for (const field of requiredAddressFields) {
    if (!deliveryAddress[field]) {
      return res.status(400).json({
        success: false,
        message: `Delivery address must include ${field}`
      });
    }
  }

  next();
};

module.exports = {
  validatePaymentRequest
};