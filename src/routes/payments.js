const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Order = require('../models/Order');
const Payment = require('../models/Payment');
const Razorpay = require('razorpay');
const crypto = require('crypto');
const twilioService = require('../services/twilio');
const { validatePaymentRequest } = require('../middleware/validation');
const axios = require('axios');

// Log environment variables (without exposing full secret)
console.log('Razorpay Key ID:', process.env.RAZORPAY_KEY_ID);
console.log('Razorpay Key Secret (first 4 chars):', process.env.RAZORPAY_KEY_SECRET?.substring(0, 4));

// Initialize Razorpay with environment variables or test keys
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_key',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'rzp_test_secret'
});

// PhonePe API configuration
const phonePeConfig = {
  merchantId: process.env.PHONEPE_MERCHANT_ID,
  saltKey: process.env.PHONEPE_SALT_KEY,
  saltIndex: process.env.PHONEPE_SALT_INDEX,
  apiEndpoint: process.env.NODE_ENV === 'production' 
    ? 'https://api.phonepe.com/apis/hermes'
    : 'https://api-staging.phonepe.com/apis/hermes'
};

// Payment status constants
const PAYMENT_STATUS = {
  PENDING: 'pending',
  COMPLETED: 'completed',
  FAILED: 'failed',
  PROCESSING: 'processing',
  REFUNDED: 'refunded'
};

// Create a new payment order
router.post('/create', protect, validatePaymentRequest, async (req, res) => {
  try {
    const { amount, fuelType, quantity, paymentMethod, deliveryAddress } = req.body;

    // Create a unique order ID
    const orderId = `ORD${Date.now()}${Math.floor(Math.random() * 1000)}`;

    // Handle different payment methods
    let paymentData = {
      orderId,
      amount,
      currency: 'INR',
      status: 'pending',
      method: paymentMethod,
      user: req.user._id,
      metadata: {
        fuelType,
        quantity,
        deliveryAddress
      }
    };

    switch (paymentMethod) {
      case 'card':
        // Create Razorpay order
        const razorpayOrder = await razorpay.orders.create({
          amount: amount * 100, // Convert to paise
          currency: 'INR',
          receipt: orderId,
          notes: {
            fuelType,
            quantity: quantity.toString()
          }
        });
        paymentData.gatewayOrderId = razorpayOrder.id;
        break;

      case 'direct_upi':
        // Generate UPI deep link
        const upiDetails = {
          pa: process.env.BUSINESS_UPI_ID,
          pn: 'Fuel Delivery',
          tr: orderId,
          am: amount.toString(),
          cu: 'INR',
          tn: `Fuel Order: ${fuelType} - ${quantity}L`
        };
        paymentData.upiTransactionRef = orderId;
        paymentData.upiDetails = upiDetails;
        break;

      case 'phonepe':
        // Create PhonePe payment request
        const payload = {
          merchantId: phonePeConfig.merchantId,
          merchantTransactionId: orderId,
          amount: amount * 100,
          merchantUserId: req.user._id.toString(),
          redirectUrl: `${process.env.FRONTEND_URL}/payment/callback`,
          redirectMode: 'POST',
          paymentInstrument: {
            type: 'UPI_INTENT',
            targetApp: 'com.phonepe.app'
          }
        };
        
        const base64Payload = Buffer.from(JSON.stringify(payload)).toString('base64');
        const string = base64Payload + '/pg/v1/pay' + phonePeConfig.saltKey;
        const sha256 = crypto.createHash('sha256').update(string).digest('hex');
        const checksum = sha256 + '###' + phonePeConfig.saltIndex;

        const phonePeResponse = await axios.post(
          `${phonePeConfig.apiEndpoint}/pg/v1/pay`,
          {
            request: base64Payload
          },
          {
            headers: {
              'X-VERIFY': checksum,
              'Content-Type': 'application/json'
            }
          }
        );

        paymentData.phonepeTransactionId = orderId;
        paymentData.phonepeDetails = phonePeResponse.data;
        break;

      case 'cash':
        paymentData.status = 'pending';
        paymentData.message = 'Payment will be collected on delivery';
        break;

      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid payment method'
        });
    }

    // Save payment details
    const payment = new Payment(paymentData);
    await payment.save();

    // Create order with payment reference
    const order = new Order({
      orderId,
      user: req.user._id,
      fuelType,
      quantity,
      price: amount,
      deliveryAddress,
      paymentMethod,
      paymentId: payment._id,
      status: 'pending'
    });
    await order.save();

    // Send SMS notification
    await twilioService.sendOrderUpdate(
      req.user.phoneNumber,
      order._id,
      'pending'
    );

    res.status(201).json({
      success: true,
      data: {
        orderId,
        amount,
        currency: 'INR',
        paymentMethod,
        gatewayOrderId: paymentData.gatewayOrderId,
        upiDetails: paymentData.upiDetails,
        phonepeDetails: paymentData.phonepeDetails
      }
    });
  } catch (error) {
    console.error('Payment creation error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating payment',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Verify payment status
router.post('/verify', protect, async (req, res) => {
  try {
    const { orderId, paymentId, signature, paymentMethod } = req.body;

    const payment = await Payment.findOne({ orderId });
    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      });
    }

    let isValid = false;
    let updateData = {};

    switch (paymentMethod) {
      case 'card':
        // Verify Razorpay signature
        const text = payment.gatewayOrderId + '|' + paymentId;
        const generated = crypto
          .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
          .update(text)
          .digest('hex');
        isValid = generated === signature;
        updateData = {
          status: isValid ? 'completed' : 'failed',
          gatewayPaymentId: paymentId,
          gatewaySignature: signature
        };
        break;

      case 'direct_upi':
        // Verify UPI transaction status
        try {
          const upiStatus = await axios.get(
            `https://api.upi.org/v1/status/${payment.upiTransactionRef}`,
            {
              headers: {
                'Authorization': `Bearer ${process.env.UPI_API_KEY}`
              }
            }
          );
          isValid = upiStatus.data.status === 'SUCCESS';
          updateData = {
            status: isValid ? 'completed' : 'failed',
            upiTransactionId: paymentId,
            upiResponse: upiStatus.data
          };
        } catch (error) {
          console.error('UPI verification error:', error);
          updateData = {
            status: 'failed',
            message: 'UPI verification failed'
          };
        }
        break;

      case 'phonepe':
        // Verify PhonePe payment status
        try {
          const string = `/pg/v1/status/${phonePeConfig.merchantId}/${payment.phonepeTransactionId}` + phonePeConfig.saltKey;
          const sha256 = crypto.createHash('sha256').update(string).digest('hex');
          const checksum = sha256 + '###' + phonePeConfig.saltIndex;

          const statusResponse = await axios.get(
            `${phonePeConfig.apiEndpoint}/pg/v1/status/${phonePeConfig.merchantId}/${payment.phonepeTransactionId}`,
            {
              headers: {
                'X-VERIFY': checksum,
                'X-MERCHANT-ID': phonePeConfig.merchantId
              }
            }
          );

          isValid = statusResponse.data.code === 'PAYMENT_SUCCESS';
          updateData = {
            status: isValid ? 'completed' : 'failed',
            phonepePaymentId: paymentId,
            phonepeResponse: statusResponse.data
          };
        } catch (error) {
          console.error('PhonePe verification error:', error);
          updateData = {
            status: 'failed',
            message: 'PhonePe verification failed'
          };
        }
        break;

      case 'cash':
        isValid = true;
        updateData = {
          status: 'pending',
          message: 'Payment pending - Cash on delivery'
        };
        break;
    }

    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: 'Payment verification failed'
      });
    }

    // Update payment status
    payment.set(updateData);
    await payment.save();

    // Update order status
    const order = await Order.findOneAndUpdate(
      { orderId },
      { 
        paymentStatus: updateData.status,
        $set: { 'payment.details': updateData }
      },
      { new: true }
    );

    // Send notifications
    if (updateData.status === 'completed') {
      await Promise.all([
        twilioService.sendPaymentConfirmation(
          req.user.phoneNumber,
          order._id,
          payment.amount
        ),
        twilioService.sendOrderUpdate(
          req.user.phoneNumber,
          order._id,
          'accepted'
        )
      ]);
    } else if (updateData.status === 'failed') {
      await twilioService.sendOrderUpdate(
        req.user.phoneNumber,
        order._id,
        'payment_failed'
      );
    }

    res.json({
      success: true,
      message: 'Payment verification completed',
      data: {
        orderId,
        status: updateData.status,
        details: updateData
      }
    });
  } catch (error) {
    console.error('Payment verification error:', error);
    res.status(500).json({
      success: false,
      message: 'Error verifying payment',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Webhook endpoints for payment status updates
router.post('/webhook/razorpay', async (req, res) => {
  try {
    const signature = req.headers['x-razorpay-signature'];
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    
    const isValid = razorpay.webhooks.verifyWebhookSignature(
      JSON.stringify(req.body),
      signature,
      secret
    );

    if (!isValid) {
      return res.status(400).json({ message: 'Invalid signature' });
    }

    const { payload } = req.body;
    const payment = await Payment.findOne({ 
      gatewayOrderId: payload.payment.entity.order_id 
    });

    if (payment) {
      await handlePaymentUpdate(payment, payload);
    }

    res.json({ status: 'ok' });
  } catch (error) {
    console.error('Razorpay webhook error:', error);
    res.status(500).json({ message: 'Webhook processing failed' });
  }
});

router.post('/webhook/phonepe', async (req, res) => {
  try {
    const signature = req.headers['x-verify'];
    const payload = req.body;

    // Verify PhonePe webhook signature
    const string = JSON.stringify(payload) + phonePeConfig.saltKey;
    const sha256 = crypto.createHash('sha256').update(string).digest('hex');
    const checksum = sha256 + '###' + phonePeConfig.saltIndex;

    if (signature !== checksum) {
      return res.status(400).json({ message: 'Invalid signature' });
    }

    const payment = await Payment.findOne({ 
      phonepeTransactionId: payload.merchantTransactionId 
    });

    if (payment) {
      await handlePaymentUpdate(payment, payload);
    }

    res.json({ status: 'ok' });
  } catch (error) {
    console.error('PhonePe webhook error:', error);
    res.status(500).json({ message: 'Webhook processing failed' });
  }
});

// Helper function to handle payment updates
async function handlePaymentUpdate(payment, payload) {
  const status = getPaymentStatus(payload);
  const previousStatus = payment.status;
  
  // Don't update if the status is moving backwards
  // (e.g., from completed to pending)
  if (previousStatus === PAYMENT_STATUS.COMPLETED && 
      status !== PAYMENT_STATUS.COMPLETED) {
    console.log(`Ignoring status update for payment ${payment.orderId}: ${previousStatus} -> ${status}`);
    return;
  }

  // Update payment status
  payment.status = status;
  payment.webhookResponse = payload;
  
  // Add status change timestamp
  payment.statusHistory = payment.statusHistory || [];
  payment.statusHistory.push({
    from: previousStatus,
    to: status,
    timestamp: new Date(),
    source: payload.event || payload.code || 'manual'
  });

  await payment.save();

  // Update order status
  const order = await Order.findOne({ orderId: payment.orderId });
  if (order) {
    order.paymentStatus = status;
    
    // Update order status based on payment status
    if (status === PAYMENT_STATUS.COMPLETED) {
      order.status = 'accepted';
    } else if (status === PAYMENT_STATUS.FAILED) {
      order.status = 'payment_failed';
    }
    
    await order.save();

    // Send notifications
    const user = await User.findById(order.user);
    if (user) {
      try {
        if (status === PAYMENT_STATUS.COMPLETED) {
          await Promise.all([
            twilioService.sendPaymentConfirmation(
              user.phoneNumber,
              order._id,
              payment.amount
            ),
            twilioService.sendOrderUpdate(
              user.phoneNumber,
              order._id,
              'accepted'
            )
          ]);
        } else if (status === PAYMENT_STATUS.FAILED) {
          await twilioService.sendOrderUpdate(
            user.phoneNumber,
            order._id,
            'payment_failed'
          );
        }
      } catch (error) {
        console.error('Error sending notifications:', error);
      }
    }
  }
}

// Helper function to determine payment status
function getPaymentStatus(payload) {
  // Razorpay status mapping
  if (payload.event === 'payment.captured' || 
      payload.event === 'order.paid') {
    return PAYMENT_STATUS.COMPLETED;
  }
  
  if (payload.event === 'payment.failed' || 
      payload.event === 'order.payment.failed') {
    return PAYMENT_STATUS.FAILED;
  }

  // PhonePe status mapping
  if (payload.code === 'PAYMENT_SUCCESS' || 
      payload.code === 'SUCCESS') {
    return PAYMENT_STATUS.COMPLETED;
  }
  
  if (payload.code === 'PAYMENT_ERROR' || 
      payload.code === 'PAYMENT_DECLINED' ||
      payload.code === 'TIMED_OUT') {
    return PAYMENT_STATUS.FAILED;
  }
  
  if (payload.code === 'PAYMENT_PENDING' ||
      payload.code === 'INITIATED') {
    return PAYMENT_STATUS.PROCESSING;
  }

  // UPI status mapping
  if (payload.status === 'SUCCESS') {
    return PAYMENT_STATUS.COMPLETED;
  }
  
  if (payload.status === 'FAILURE') {
    return PAYMENT_STATUS.FAILED;
  }

  return PAYMENT_STATUS.PENDING;
}

// Manual payment status update route (for testing and admin use)
router.post('/:orderId/update-status', protect, async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status, reason } = req.body;

    // Validate status
    if (!Object.values(PAYMENT_STATUS).includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid payment status'
      });
    }

    const payment = await Payment.findOne({ orderId });
    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      });
    }

    // Update payment status
    await handlePaymentUpdate(payment, {
      event: 'manual_update',
      reason,
      status
    });

    res.json({
      success: true,
      message: 'Payment status updated successfully',
      data: {
        orderId,
        status: payment.status,
        statusHistory: payment.statusHistory
      }
    });
  } catch (error) {
    console.error('Error updating payment status:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating payment status',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Get payment status with history
router.get('/:orderId/status', protect, async (req, res) => {
  try {
    const { orderId } = req.params;
    const payment = await Payment.findOne({ orderId })
      .select('-webhookResponse -__v')
      .lean();

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      });
    }

    // Get associated order
    const order = await Order.findOne({ orderId })
      .select('status paymentStatus')
      .lean();

    res.json({
      success: true,
      data: {
        ...payment,
        orderStatus: order?.status,
        isRefundable: payment.status === PAYMENT_STATUS.COMPLETED && 
                     Date.now() - new Date(payment.updatedAt).getTime() < 24 * 60 * 60 * 1000 // 24 hours
      }
    });
  } catch (error) {
    console.error('Error fetching payment status:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching payment status',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

module.exports = router; 