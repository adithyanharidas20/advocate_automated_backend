const User = require('../models/User');
const Case = require('../models/Case');
const Payment = require('../models/Payment');

// @desc    Search for advocates
// @route   GET /api/client/advocates/search
// @access  Private/Client
exports.searchAdvocates = async (req, res) => {
  try {
    const { specialization, name, minExperience } = req.query;
    
    const query = { role: 'advocate', isApproved: true };
    
    if (specialization) {
      query.specialization = new RegExp(specialization, 'i');
    }
    
    if (name) {
      query.name = new RegExp(name, 'i');
    }
    
    if (minExperience) {
      query.experience = { $gte: parseInt(minExperience) };
    }

    const advocates = await User.find(query)
      .select('-password')
      .sort({ rating: -1, experience: -1 });

    res.json({
      success: true,
      count: advocates.length,
      advocates
    });
  } catch (error) {
    console.error('Search advocates error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get advocate details
// @route   GET /api/client/advocates/:id
// @access  Private/Client
exports.getAdvocateDetails = async (req, res) => {
  try {
    const advocate = await User.findOne({ 
      _id: req.params.id, 
      role: 'advocate',
      isApproved: true 
    }).select('-password');

    if (!advocate) {
      return res.status(404).json({ message: 'Advocate not found' });
    }

    // Get case statistics
    const totalCases = await Case.countDocuments({ advocate: advocate._id });
    const wonCases = await Case.countDocuments({ advocate: advocate._id, status: 'Won' });

    res.json({
      success: true,
      advocate: {
        ...advocate.toObject(),
        statistics: {
          totalCases,
          wonCases
        }
      }
    });
  } catch (error) {
    console.error('Get advocate details error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Book appointment with advocate
// @route   POST /api/client/appointments
// @access  Private/Client
exports.bookAppointment = async (req, res) => {
  try {
    const { advocateId, caseDetails } = req.body;

    // Verify advocate exists and is approved
    const advocate = await User.findOne({ 
      _id: advocateId, 
      role: 'advocate',
      isApproved: true 
    });

    if (!advocate) {
      return res.status(404).json({ message: 'Advocate not found or not approved' });
    }

    // Create a new case
    const newCase = await Case.create({
      ...caseDetails,
      advocate: advocateId,
      client: req.user.id,
      status: 'Pending'
    });

    res.status(201).json({
      success: true,
      message: 'Appointment booked successfully',
      case: newCase
    });
  } catch (error) {
    console.error('Book appointment error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get client's cases
// @route   GET /api/client/cases
// @access  Private/Client
exports.getMyCases = async (req, res) => {
  try {
    const cases = await Case.find({ client: req.user.id })
      .populate('advocate', 'name email phone specialization')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: cases.length,
      cases
    });
  } catch (error) {
    console.error('Get my cases error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get single case details
// @route   GET /api/client/cases/:id
// @access  Private/Client
exports.getCaseDetails = async (req, res) => {
  try {
    const caseData = await Case.findOne({ 
      _id: req.params.id, 
      client: req.user.id 
    })
      .populate('advocate', 'name email phone specialization')
      .populate('caseHistory.updatedBy', 'name');

    if (!caseData) {
      return res.status(404).json({ message: 'Case not found' });
    }

    res.json({
      success: true,
      case: caseData
    });
  } catch (error) {
    console.error('Get case details error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get payment history
// @route   GET /api/client/payments
// @access  Private/Client
exports.getPaymentHistory = async (req, res) => {
  try {
    const payments = await Payment.find({ client: req.user.id })
      .populate('advocate', 'name email')
      .populate('case', 'caseNumber title')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: payments.length,
      payments
    });
  } catch (error) {
    console.error('Get payment history error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Make payment
// @route   POST /api/client/payments/:paymentId/pay
// @access  Private/Client
exports.makePayment = async (req, res) => {
  try {
    const { amount, paymentMethod, transactionId } = req.body;
    
    const payment = await Payment.findOne({ 
      _id: req.params.paymentId, 
      client: req.user.id 
    });

    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    if (payment.status === 'Paid') {
      return res.status(400).json({ message: 'Payment already completed' });
    }

    // Add to payment history
    payment.paymentHistory.push({
      amount,
      paymentMethod,
      transactionId,
      paidAt: new Date()
    });

    // Update paid amount
    payment.paidAmount += amount;
    payment.paymentMethod = paymentMethod;
    payment.transactionId = transactionId;

    await payment.save();

    res.json({
      success: true,
      message: 'Payment processed successfully',
      payment
    });
  } catch (error) {
    console.error('Make payment error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get client dashboard
// @route   GET /api/client/dashboard
// @access  Private/Client
exports.getDashboard = async (req, res) => {
  try {
    const totalCases = await Case.countDocuments({ client: req.user.id });
    const activeCases = await Case.countDocuments({ 
      client: req.user.id, 
      status: 'Active' 
    });
    const pendingPayments = await Payment.countDocuments({ 
      client: req.user.id, 
      status: { $in: ['Pending', 'Overdue', 'Partial'] } 
    });

    const recentCases = await Case.find({ client: req.user.id })
      .populate('advocate', 'name email specialization')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      success: true,
      stats: {
        totalCases,
        activeCases,
        pendingPayments
      },
      recentCases
    });
  } catch (error) {
    console.error('Get dashboard error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};