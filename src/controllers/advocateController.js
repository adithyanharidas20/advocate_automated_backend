const Case = require('../models/Case');
const User = require('../models/User');
const Payment = require('../models/Payment');
const Task = require('../models/Task');

// @desc    Get advocate dashboard stats
// @route   GET /api/advocate/dashboard
// @access  Private/Advocate
exports.getDashboard = async (req, res) => {
  try {
    const advocateId = req.user.id;

    const totalCases = await Case.countDocuments({ advocate: advocateId });
    const activeCases = await Case.countDocuments({ advocate: advocateId, status: 'Active' });
    const totalClients = await Case.distinct('client', { advocate: advocateId });
    const pendingPayments = await Payment.countDocuments({ 
      advocate: advocateId, 
      status: { $in: ['Pending', 'Overdue', 'Partial'] } 
    });

    const recentCases = await Case.find({ advocate: advocateId })
      .populate('client', 'name email phone')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      success: true,
      stats: {
        totalCases,
        activeCases,
        totalClients: totalClients.length,
        pendingPayments
      },
      recentCases
    });
  } catch (error) {
    console.error('Get dashboard error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get all cases for advocate
// @route   GET /api/advocate/cases
// @access  Private/Advocate
exports.getCases = async (req, res) => {
  try {
    const cases = await Case.find({ advocate: req.user.id })
      .populate('client', 'name email phone')
      .populate('juniorAdvocates', 'name email')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: cases.length,
      cases
    });
  } catch (error) {
    console.error('Get cases error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get single case
// @route   GET /api/advocate/cases/:id
// @access  Private/Advocate
exports.getCase = async (req, res) => {
  try {
    const caseData = await Case.findOne({ 
      _id: req.params.id, 
      advocate: req.user.id 
    })
      .populate('client', 'name email phone address')
      .populate('juniorAdvocates', 'name email phone')
      .populate('caseHistory.updatedBy', 'name');

    if (!caseData) {
      return res.status(404).json({ message: 'Case not found' });
    }

    res.json({
      success: true,
      case: caseData
    });
  } catch (error) {
    console.error('Get case error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Create new case
// @route   POST /api/advocate/cases
// @access  Private/Advocate
exports.createCase = async (req, res) => {
  try {
    const caseData = {
      ...req.body,
      advocate: req.user.id
    };

    const newCase = await Case.create(caseData);

    res.status(201).json({
      success: true,
      case: newCase
    });
  } catch (error) {
    console.error('Create case error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Update case
// @route   PUT /api/advocate/cases/:id
// @access  Private/Advocate
exports.updateCase = async (req, res) => {
  try {
    let caseData = await Case.findOne({ 
      _id: req.params.id, 
      advocate: req.user.id 
    });

    if (!caseData) {
      return res.status(404).json({ message: 'Case not found' });
    }

    // Add to case history if status changed
    if (req.body.status && req.body.status !== caseData.status) {
      caseData.caseHistory.push({
        event: `Status changed to ${req.body.status}`,
        description: req.body.historyNote || '',
        updatedBy: req.user.id
      });
    }

    Object.assign(caseData, req.body);
    await caseData.save();

    res.json({
      success: true,
      case: caseData
    });
  } catch (error) {
    console.error('Update case error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Delete case
// @route   DELETE /api/advocate/cases/:id
// @access  Private/Advocate
exports.deleteCase = async (req, res) => {
  try {
    const caseData = await Case.findOneAndDelete({ 
      _id: req.params.id, 
      advocate: req.user.id 
    });

    if (!caseData) {
      return res.status(404).json({ message: 'Case not found' });
    }

    res.json({
      success: true,
      message: 'Case deleted successfully'
    });
  } catch (error) {
    console.error('Delete case error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get all clients
// @route   GET /api/advocate/clients
// @access  Private/Advocate
exports.getClients = async (req, res) => {
  try {
    const cases = await Case.find({ advocate: req.user.id })
      .populate('client', 'name email phone address')
      .select('client');

    // Get unique clients
    const clientMap = new Map();
    cases.forEach(c => {
      if (c.client && !clientMap.has(c.client._id.toString())) {
        clientMap.set(c.client._id.toString(), c.client);
      }
    });

    const clients = Array.from(clientMap.values());

    res.json({
      success: true,
      count: clients.length,
      clients
    });
  } catch (error) {
    console.error('Get clients error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get junior advocates
// @route   GET /api/advocate/juniors
// @access  Private/Advocate
exports.getJuniors = async (req, res) => {
  try {
    const juniors = await User.find({ 
      role: 'junior', 
      seniorAdvocate: req.user.id 
    }).select('-password');

    res.json({
      success: true,
      count: juniors.length,
      juniors
    });
  } catch (error) {
    console.error('Get juniors error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Add junior advocate
// @route   POST /api/advocate/juniors
// @access  Private/Advocate
exports.addJunior = async (req, res) => {
  try {
    const juniorData = {
      ...req.body,
      role: 'junior',
      seniorAdvocate: req.user.id
    };

    const junior = await User.create(juniorData);

    res.status(201).json({
      success: true,
      junior
    });
  } catch (error) {
    console.error('Add junior error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};