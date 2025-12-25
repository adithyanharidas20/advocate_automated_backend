const User = require('../models/User');
const Case = require('../models/Case');
const Payment = require('../models/Payment');

// @desc    Get all pending advocates
// @route   GET /api/admin/advocates/pending
// @access  Private/Admin
exports.getPendingAdvocates = async (req, res) => {
  try {
    const advocates = await User.find({ 
      role: 'advocate', 
      isApproved: false 
    }).select('-password');

    res.json({
      success: true,
      count: advocates.length,
      advocates
    });
  } catch (error) {
    console.error('Get pending advocates error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Approve advocate
// @route   PUT /api/admin/advocates/:id/approve
// @access  Private/Admin
exports.approveAdvocate = async (req, res) => {
  try {
    const advocate = await User.findById(req.params.id);

    if (!advocate) {
      return res.status(404).json({ message: 'Advocate not found' });
    }

    if (advocate.role !== 'advocate') {
      return res.status(400).json({ message: 'User is not an advocate' });
    }

    advocate.isApproved = true;
    await advocate.save();

    res.json({
      success: true,
      message: 'Advocate approved successfully',
      advocate
    });
  } catch (error) {
    console.error('Approve advocate error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Reject advocate
// @route   PUT /api/admin/advocates/:id/reject
// @access  Private/Admin
exports.rejectAdvocate = async (req, res) => {
  try {
    const advocate = await User.findByIdAndDelete(req.params.id);

    if (!advocate) {
      return res.status(404).json({ message: 'Advocate not found' });
    }

    res.json({
      success: true,
      message: 'Advocate registration rejected and removed'
    });
  } catch (error) {
    console.error('Reject advocate error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get all advocates
// @route   GET /api/admin/advocates
// @access  Private/Admin
exports.getAllAdvocates = async (req, res) => {
  try {
    const advocates = await User.find({ role: 'advocate' }).select('-password');

    res.json({
      success: true,
      count: advocates.length,
      advocates
    });
  } catch (error) {
    console.error('Get all advocates error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get platform statistics
// @route   GET /api/admin/stats
// @access  Private/Admin
exports.getPlatformStats = async (req, res) => {
  try {
    const totalAdvocates = await User.countDocuments({ role: 'advocate', isApproved: true });
    const pendingAdvocates = await User.countDocuments({ role: 'advocate', isApproved: false });
    const totalClients = await User.countDocuments({ role: 'client' });
    const totalCases = await Case.countDocuments();
    const activeCases = await Case.countDocuments({ status: 'Active' });
    const totalRevenue = await Payment.aggregate([
      { $match: { status: 'Paid' } },
      { $group: { _id: null, total: { $sum: '$paidAmount' } } }
    ]);

    res.json({
      success: true,
      stats: {
        totalAdvocates,
        pendingAdvocates,
        totalClients,
        totalCases,
        activeCases,
        totalRevenue: totalRevenue.length > 0 ? totalRevenue[0].total : 0
      }
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password');

    res.json({
      success: true,
      count: users.length,
      users
    });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};