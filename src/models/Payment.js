const mongoose = require('mongoose');

const statusHistorySchema = new mongoose.Schema({
  from: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'processing', 'refunded'],
    required: true
  },
  to: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'processing', 'refunded'],
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  source: {
    type: String,
    required: true
  }
}, { _id: false });

const paymentSchema = new mongoose.Schema({
  orderId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  amount: {
    type: Number,
    required: true,
    min: 1
  },
  currency: {
    type: String,
    default: 'INR',
    uppercase: true,
    enum: ['INR']
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'processing', 'refunded'],
    default: 'pending',
    index: true
  },
  statusHistory: [statusHistorySchema],
  method: {
    type: String,
    enum: ['card', 'direct_upi', 'phonepe', 'cash'],
    required: true,
    index: true
  },
  // Razorpay specific fields
  gatewayOrderId: String,
  gatewayPaymentId: String,
  gatewaySignature: String,
  
  // UPI specific fields
  upiTransactionRef: String,
  upiTransactionId: String,
  upiDetails: {
    pa: String, // Payee UPI ID
    pn: String, // Payee Name
    tr: String, // Transaction Reference
    am: String, // Amount
    cu: String, // Currency
    tn: String  // Transaction Note
  },
  upiResponse: {
    type: Map,
    of: mongoose.Schema.Types.Mixed
  },
  
  // PhonePe specific fields
  phonepeTransactionId: String,
  phonepePaymentId: String,
  phonepeDetails: {
    type: Map,
    of: mongoose.Schema.Types.Mixed
  },
  phonepeResponse: {
    type: Map,
    of: mongoose.Schema.Types.Mixed
  },
  
  message: String,
  metadata: {
    type: Map,
    of: mongoose.Schema.Types.Mixed
  },
  webhookResponse: {
    type: Map,
    of: mongoose.Schema.Types.Mixed
  }
}, {
  timestamps: true
});

// Indexes
paymentSchema.index({ createdAt: -1 });
paymentSchema.index({ updatedAt: -1 });
paymentSchema.index({ 'metadata.fuelType': 1 });

// Methods
paymentSchema.methods.updateStatus = async function(status, details = {}) {
  const previousStatus = this.status;
  this.status = status;
  
  // Add to status history
  if (!this.statusHistory) {
    this.statusHistory = [];
  }
  
  this.statusHistory.push({
    from: previousStatus,
    to: status,
    timestamp: new Date(),
    source: details.source || 'manual'
  });

  Object.assign(this, details);
  return this.save();
};

// Statics
paymentSchema.statics.findByOrderId = function(orderId) {
  return this.findOne({ orderId });
};

paymentSchema.statics.findPendingPayments = function() {
  return this.find({ status: 'pending' })
    .sort({ createdAt: -1 });
};

// Virtuals
paymentSchema.virtual('isCompleted').get(function() {
  return this.status === 'completed';
});

paymentSchema.virtual('isFailed').get(function() {
  return this.status === 'failed';
});

paymentSchema.virtual('isPending').get(function() {
  return this.status === 'pending';
});

paymentSchema.virtual('isProcessing').get(function() {
  return this.status === 'processing';
});

paymentSchema.virtual('isRefunded').get(function() {
  return this.status === 'refunded';
});

paymentSchema.virtual('lastStatusChange').get(function() {
  if (!this.statusHistory || this.statusHistory.length === 0) {
    return null;
  }
  return this.statusHistory[this.statusHistory.length - 1];
});

// Configure options
paymentSchema.set('toJSON', {
  virtuals: true,
  transform: function(doc, ret) {
    delete ret.__v;
    delete ret.webhookResponse;
    return ret;
  }
});

const Payment = mongoose.model('Payment', paymentSchema);

module.exports = Payment; 