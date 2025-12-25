const Payment = require('../models/Payment');
const Case = require('../models/Case');

// ============================================
// CREATE PAYMENT / INVOICE
// ============================================
exports.createPayment = async (req, res) => {
  try {
    const { caseId, clientId, amount, description, dueDate } = req.body;

    if (!caseId || !clientId || !amount) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    // 1️⃣ Find case by ID ONLY (avoid false negatives)
    const caseData = await Case.findById(caseId);

    if (!caseData) {
      return res.status(404).json({ message: 'Case not found' });
    }

    // 2️⃣ SAFETY CHECK: Case advocate ownership
    // If advocate not set (old data), auto-attach it
    if (!caseData.advocate) {
      caseData.advocate = req.user.id;
      await caseData.save();
    }

    // If advocate exists but mismatch → deny access
    if (caseData.advocate.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Unauthorized access to case' });
    }

    // 3️⃣ Create payment
    await Payment.create({
      case: caseId,
      client: clientId,
      advocate: req.user.id,
      amount,
      description,
      dueDate
    });
    // 4️⃣ Populate response
    const populatedPayment = await Payment.findById(payment._id)
      .populate('client', 'name email phone')
      .populate('case', 'caseNumber title');

    res.status(201).json({
      success: true,
      message: 'Invoice created successfully',
      payment: populatedPayment
    });

  } catch (error) {
    console.error('Create payment error:', error);
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
};

// ============================================
// GET ALL PAYMENTS (ADVOCATE)
// ============================================
exports.getPayments = async (req, res) => {
  try {
    const { status } = req.query;

    const query = { advocate: req.user.id };
    if (status) query.status = status;

    const payments = await Payment.find(query)
      .populate('client', 'name email phone')
      .populate('case', 'caseNumber title')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: payments.length,
      payments
    });
  } catch (error) {
    console.error('Get payments error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// ============================================
// GET SINGLE PAYMENT
// ============================================
exports.getPayment = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id)
      .populate('client', 'name email phone address')
      .populate('advocate', 'name email phone')
      .populate('case', 'caseNumber title');

    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    if (
      payment.advocate._id.toString() !== req.user.id &&
      payment.client._id.toString() !== req.user.id
    ) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json({ success: true, payment });
  } catch (error) {
    console.error('Get payment error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// ============================================
// UPDATE PAYMENT (ADVOCATE)
// ============================================
exports.updatePayment = async (req, res) => {
  try {
    let payment = await Payment.findOne({
      _id: req.params.id,
      advocate: req.user.id
    });

    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    const { amount, description, dueDate, status } = req.body;

    if (amount !== undefined) payment.amount = amount;
    if (description) payment.description = description;
    if (dueDate) payment.dueDate = dueDate;
    if (status) payment.status = status;

    await payment.save();

    payment = await Payment.findById(payment._id)
      .populate('client', 'name email')
      .populate('case', 'caseNumber title');

    res.json({
      success: true,
      message: 'Payment updated successfully',
      payment
    });
  } catch (error) {
    console.error('Update payment error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// ============================================
// RECORD PAYMENT RECEIVED
// ============================================
exports.recordPayment = async (req, res) => {
  try {
    const { amount, paymentMethod, transactionId, notes } = req.body;

    let payment = await Payment.findOne({
      _id: req.params.id,
      advocate: req.user.id
    });

    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    payment.paymentHistory.push({
      amount,
      paymentMethod,
      transactionId,
      notes,
      paidAt: new Date()
    });

    payment.paidAmount += amount;
    payment.paymentMethod = paymentMethod;
    payment.transactionId = transactionId;

    if (payment.paidAmount >= payment.amount) {
      payment.status = 'Paid';
    } else {
      payment.status = 'Partial';
    }

    await payment.save();

    payment = await Payment.findById(payment._id)
      .populate('client', 'name email')
      .populate('case', 'caseNumber title');

    res.json({
      success: true,
      message: 'Payment recorded successfully',
      payment
    });
  } catch (error) {
    console.error('Record payment error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// ============================================
// DELETE PAYMENT
// ============================================
exports.deletePayment = async (req, res) => {
  try {
    const payment = await Payment.findOneAndDelete({
      _id: req.params.id,
      advocate: req.user.id
    });

    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    res.json({
      success: true,
      message: 'Payment deleted successfully'
    });
  } catch (error) {
    console.error('Delete payment error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
