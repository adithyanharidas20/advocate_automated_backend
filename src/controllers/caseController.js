const Case = require('../models/Case');

/* =====================================================
   CREATE CASE  ✅ (ADDED)
   POST /api/cases
   Advocate only
===================================================== */
exports.createCase = async (req, res) => {
  try {
    const { caseTitle, caseType, clientId, description } = req.body;

    if (!caseTitle || !caseType || !clientId || !description) {
      return res.status(400).json({
        success: false,
        message: 'All required fields must be provided'
      });
    }

    const newCase = await Case.create({
      caseTitle,
      caseType,
      clientId,
      advocateId: req.user.id,
      description
    });

    res.status(201).json({
      success: true,
      message: 'Case created successfully',
      case: newCase
    });
  } catch (error) {
    console.error('Create case error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating case',
      error: error.message
    });
  }
};

/* =====================================================
   ADD CASE HISTORY
===================================================== */
exports.addCaseHistory = async (req, res) => {
  try {
    const { event, notes } = req.body;

    const caseData = await Case.findOne({
      _id: req.params.id,
      advocateId: req.user.id
    });

    if (!caseData) {
      return res.status(404).json({ message: 'Case not found' });
    }

    caseData.caseHistory.push({
      event,
      details: notes || '',
      updatedBy: req.user.id
    });

    await caseData.save();

    res.json({
      success: true,
      message: 'Case history added successfully'
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

/* =====================================================
   UPDATE CASE STATUS
===================================================== */
exports.updateCaseStatus = async (req, res) => {
  try {
    const { status, notes } = req.body;

    const caseData = await Case.findOne({
      _id: req.params.id,
      advocateId: req.user.id
    });

    if (!caseData) {
      return res.status(404).json({ message: 'Case not found' });
    }

    caseData.status = status;

    caseData.caseHistory.push({
      event: `Status changed to ${status}`,
      details: notes || '',
      updatedBy: req.user.id
    });

    await caseData.save();

    res.json({
      success: true,
      message: 'Case status updated successfully'
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

/* =====================================================
   CASE STATISTICS
===================================================== */
exports.getCaseStatistics = async (req, res) => {
  try {
    const advocateId = req.user.id;

    const totalCases = await Case.countDocuments({ advocateId });

    res.json({
      success: true,
      totalCases
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
// @desc    Get all cases for advocate
// @route   GET /api/cases
// @access  Private/Advocate
exports.getCases = async (req, res) => {
  try {
    const cases = await Case.find({
      advocateId: req.user.id
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: cases.length,
      cases
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
};
