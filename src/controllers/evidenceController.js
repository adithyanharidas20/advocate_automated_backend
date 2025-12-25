const Evidence = require('../models/Evidence');
const Case = require('../models/Case');

/* =====================================================
   UPLOAD EVIDENCE
   POST /api/evidence
   Advocate only
===================================================== */
exports.uploadEvidence = async (req, res) => {
  try {
    const { caseId, title, description, category } = req.body;

    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    // Check case belongs to advocate
    const caseData = await Case.findOne({
      _id: caseId,
      advocateId: req.user.id
    });

    if (!caseData) {
      return res.status(404).json({ message: 'Case not found or access denied' });
    }

    const evidence = await Evidence.create({
      caseId,
      title,
      description,
      category,
      fileName: req.file.originalname,
      fileUrl: `/uploads/${req.file.filename}`,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      uploadedBy: req.user.id
    });

    // Add to case history
    caseData.caseHistory.push({
      event: 'Evidence uploaded',
      details: `Evidence "${title}" uploaded`,
      updatedBy: req.user.id
    });

    await caseData.save();

    res.status(201).json({
      success: true,
      message: 'Evidence uploaded successfully',
      evidence
    });
  } catch (error) {
    console.error('Upload evidence error:', error);
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
};

/* =====================================================
   GET EVIDENCE FOR A CASE
   GET /api/evidence/case/:caseId
===================================================== */
exports.getCaseEvidence = async (req, res) => {
  try {
    const evidence = await Evidence.find({
      caseId: req.params.caseId
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: evidence.length,
      evidence
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
};

/* =====================================================
   DELETE EVIDENCE
   DELETE /api/evidence/:id
   Advocate only
===================================================== */
exports.deleteEvidence = async (req, res) => {
  try {
    const evidence = await Evidence.findById(req.params.id);

    if (!evidence) {
      return res.status(404).json({ message: 'Evidence not found' });
    }

    if (evidence.uploadedBy.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    await evidence.deleteOne();

    res.json({
      success: true,
      message: 'Evidence deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
};
