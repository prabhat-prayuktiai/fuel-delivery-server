const twilio = require('twilio');

class TwilioService {
  constructor() {
    // Log raw values for debugging
    console.log('Raw Twilio Config Values:');
    console.log('TWILIO_PHONE_NUMBER:', process.env.TWILIO_PHONE_NUMBER);
    console.log('TWILIO_ACCOUNT_SID:', process.env.TWILIO_ACCOUNT_SID?.substring(0, 6) + '...');
    console.log('TWILIO_AUTH_TOKEN:', process.env.TWILIO_AUTH_TOKEN ? '(set)' : '(not set)');

    this.client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
    this.fromNumber = process.env.TWILIO_PHONE_NUMBER;

    if (!this.fromNumber) {
      console.error('Twilio phone number is not set in environment variables');
    }
  }

  async sendSMS(to, message) {
    if (!this.fromNumber) {
      console.error('Missing Twilio phone number. Current value:', this.fromNumber);
      throw new Error('Twilio phone number is missing');
    }

    // Ensure the phone number has the '+' prefix for both 'to' and 'from' numbers
    const formattedTo = to.startsWith('+') ? to : `+${to}`;
    const formattedFrom = this.fromNumber.startsWith('+') ? this.fromNumber : `+${this.fromNumber}`;

    console.log('Sending SMS with:', {
      to: formattedTo,
      from: formattedFrom,
      messageLength: message.length
    });

    try {
      const response = await this.client.messages.create({
        body: message,
        from: formattedFrom,
        to: formattedTo
      });

      console.log('SMS sent successfully:', response.sid);
      return response;
    } catch (error) {
      console.error('Twilio error details:', {
        code: error.code,
        message: error.message,
        status: error.status
      });
      throw error;
    }
  }

  async sendOTP(phoneNumber, otp) {
    const message = `Your OTP for Fuel Delivery is: ${otp}. Valid for 10 minutes.`;
    return this.sendSMS(phoneNumber, message);
  }

  async sendOrderUpdate(phoneNumber, orderId, status) {
    const statusMessages = {
      pending: 'has been created and is awaiting payment',
      accepted: 'has been accepted and is being processed',
      in_progress: 'is in progress. Our delivery partner is on the way',
      completed: 'has been completed. Thank you for using our service',
      cancelled: 'has been cancelled'
    };

    const message = `Your Fuel Delivery order #${orderId} ${statusMessages[status] || 'status has been updated'}`;
    return this.sendSMS(phoneNumber, message);
  }

  async sendPaymentConfirmation(phoneNumber, orderId, amount) {
    const message = `Payment of ₹${amount} received for order #${orderId}. Thank you for your payment!`;
    return this.sendSMS(phoneNumber, message);
  }
}

// Export singleton instance
const twilioService = new TwilioService();
module.exports = twilioService; 