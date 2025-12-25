const crypto = require('crypto');
const axios = require('axios');

/**
 * Payment Gateway Configuration
 * You can integrate with Razorpay, Stripe, or PayU
 */
const PAYMENT_CONFIG = {
  RAZORPAY_KEY_ID: process.env.RAZORPAY_KEY_ID,
  RAZORPAY_KEY_SECRET: process.env.RAZORPAY_KEY_SECRET,
  PAYMENT_GATEWAY: process.env.PAYMENT_GATEWAY || 'razorpay' // razorpay, stripe, payu
};

/**
 * Generate Razorpay Order
 * @param {Number} amount - Amount in rupees
 * @param {String} currency - Currency code (default: INR)
 * @param {Object} receipt - Receipt/reference number
 * @returns {Object} Order details
 */
const createRazorpayOrder = async (amount, currency = 'INR', receipt) => {
  try {
    const options = {
      amount: amount * 100, // Convert to paise
      currency: currency,
      receipt: receipt,
      payment_capture: 1 // Auto capture payment
    };

    const auth = Buffer.from(
      `${PAYMENT_CONFIG.RAZORPAY_KEY_ID}:${PAYMENT_CONFIG.RAZORPAY_KEY_SECRET}`
    ).toString('base64');

    const response = await axios.post(
      'https://api.razorpay.com/v1/orders',
      options,
      {
        headers: {
          'Authorization': `Basic ${auth}`,
          'Content-Type': 'application/json'
        }
      }
    );

    return {
      success: true,
      orderId: response.data.id,
      amount: response.data.amount,
      currency: response.data.currency,
      receipt: response.data.receipt
    };
  } catch (error) {
    console.error('Razorpay order creation error:', error);
    throw new Error('Failed to create payment order');
  }
};

/**
 * Verify Razorpay Payment Signature
 * @param {String} orderId - Razorpay order ID
 * @param {String} paymentId - Razorpay payment ID
 * @param {String} signature - Razorpay signature
 * @returns {Boolean} Verification status
 */
const verifyRazorpaySignature = (orderId, paymentId, signature) => {
  try {
    const text = `${orderId}|${paymentId}`;
    const expectedSignature = crypto
      .createHmac('sha256', PAYMENT_CONFIG.RAZORPAY_KEY_SECRET)
      .update(text)
      .digest('hex');

    return expectedSignature === signature;
  } catch (error) {
    console.error('Signature verification error:', error);
    return false;
  }
};

/**
 * Create Payment Record
 * @param {Object} paymentData - Payment details
 * @returns {Object} Payment record
 */
const createPaymentRecord = async (paymentData) => {
  const {
    caseId,
    clientId,
    advocateId,
    amount,
    paymentMethod,
    transactionId,
    orderId,
    status = 'pending',
    description
  } = paymentData;

  return {
    caseId,
    clientId,
    advocateId,
    amount,
    paymentMethod,
    transactionId,
    orderId,
    status,
    description,
    paymentDate: new Date(),
    createdAt: new Date()
  };
};

/**
 * Process Online Payment
 * @param {Object} paymentDetails - Payment information
 * @returns {Object} Payment result
 */
const processOnlinePayment = async (paymentDetails) => {
  const { amount, caseId, clientId, advocateId, description } = paymentDetails;

  try {
    // Generate unique receipt
    const receipt = `RCP_${Date.now()}_${caseId}`;

    // Create order with payment gateway
    const order = await createRazorpayOrder(amount, 'INR', receipt);

    // Create payment record in database
    const paymentRecord = await createPaymentRecord({
      caseId,
      clientId,
      advocateId,
      amount,
      paymentMethod: 'online',
      orderId: order.orderId,
      status: 'pending',
      description
    });

    return {
      success: true,
      order,
      paymentRecord,
      keyId: PAYMENT_CONFIG.RAZORPAY_KEY_ID
    };
  } catch (error) {
    console.error('Payment processing error:', error);
    throw error;
  }
};

/**
 * Verify and Update Payment
 * @param {Object} verificationData - Payment verification data
 * @returns {Object} Updated payment
 */
const verifyAndUpdatePayment = async (verificationData) => {
  const { orderId, paymentId, signature, paymentRecordId } = verificationData;

  try {
    // Verify signature
    const isValid = verifyRazorpaySignature(orderId, paymentId, signature);

    if (!isValid) {
      throw new Error('Invalid payment signature');
    }

    // Update payment record (you'll need to implement database update)
    const updatedPayment = {
      status: 'completed',
      transactionId: paymentId,
      verifiedAt: new Date()
    };

    return {
      success: true,
      verified: true,
      payment: updatedPayment
    };
  } catch (error) {
    console.error('Payment verification error:', error);
    throw error;
  }
};

/**
 * Process Cash Payment
 * @param {Object} paymentDetails - Cash payment details
 * @returns {Object} Payment record
 */
const processCashPayment = async (paymentDetails) => {
  const { caseId, clientId, advocateId, amount, description } = paymentDetails;

  try {
    const transactionId = `CASH_${Date.now()}_${caseId}`;

    const paymentRecord = await createPaymentRecord({
      caseId,
      clientId,
      advocateId,
      amount,
      paymentMethod: 'cash',
      transactionId,
      status: 'completed',
      description
    });

    return {
      success: true,
      payment: paymentRecord
    };
  } catch (error) {
    console.error('Cash payment error:', error);
    throw error;
  }
};

/**
 * Generate Invoice Number
 * @returns {String} Invoice number
 */
const generateInvoiceNumber = () => {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 1000);
  return `INV-${timestamp}-${random}`;
};

/**
 * Calculate Payment Summary
 * @param {Array} payments - Array of payments
 * @returns {Object} Payment summary
 */
const calculatePaymentSummary = (payments) => {
  const summary = {
    totalAmount: 0,
    paidAmount: 0,
    pendingAmount: 0,
    completedPayments: 0,
    pendingPayments: 0,
    failedPayments: 0
  };

  payments.forEach(payment => {
    summary.totalAmount += payment.amount;

    if (payment.status === 'completed') {
      summary.paidAmount += payment.amount;
      summary.completedPayments++;
    } else if (payment.status === 'pending') {
      summary.pendingAmount += payment.amount;
      summary.pendingPayments++;
    } else if (payment.status === 'failed') {
      summary.failedPayments++;
    }
  });

  return summary;
};

/**
 * Process Refund
 * @param {String} paymentId - Razorpay payment ID
 * @param {Number} amount - Refund amount (optional, full refund if not specified)
 * @returns {Object} Refund details
 */
const processRefund = async (paymentId, amount = null) => {
  try {
    const auth = Buffer.from(
      `${PAYMENT_CONFIG.RAZORPAY_KEY_ID}:${PAYMENT_CONFIG.RAZORPAY_KEY_SECRET}`
    ).toString('base64');

    const refundData = amount ? { amount: amount * 100 } : {};

    const response = await axios.post(
      `https://api.razorpay.com/v1/payments/${paymentId}/refund`,
      refundData,
      {
        headers: {
          'Authorization': `Basic ${auth}`,
          'Content-Type': 'application/json'
        }
      }
    );

    return {
      success: true,
      refundId: response.data.id,
      amount: response.data.amount / 100,
      status: response.data.status
    };
  } catch (error) {
    console.error('Refund processing error:', error);
    throw new Error('Failed to process refund');
  }
};

/**
 * Get Payment Status
 * @param {String} paymentId - Razorpay payment ID
 * @returns {Object} Payment status
 */
const getPaymentStatus = async (paymentId) => {
  try {
    const auth = Buffer.from(
      `${PAYMENT_CONFIG.RAZORPAY_KEY_ID}:${PAYMENT_CONFIG.RAZORPAY_KEY_SECRET}`
    ).toString('base64');

    const response = await axios.get(
      `https://api.razorpay.com/v1/payments/${paymentId}`,
      {
        headers: {
          'Authorization': `Basic ${auth}`
        }
      }
    );

    return {
      success: true,
      payment: {
        id: response.data.id,
        amount: response.data.amount / 100,
        status: response.data.status,
        method: response.data.method,
        createdAt: response.data.created_at
      }
    };
  } catch (error) {
    console.error('Get payment status error:', error);
    throw new Error('Failed to get payment status');
  }
};

module.exports = {
  createRazorpayOrder,
  verifyRazorpaySignature,
  createPaymentRecord,
  processOnlinePayment,
  verifyAndUpdatePayment,
  processCashPayment,
  generateInvoiceNumber,
  calculatePaymentSummary,
  processRefund,
  getPaymentStatus
};