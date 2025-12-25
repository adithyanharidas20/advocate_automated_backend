const express = require('express');
const router = express.Router();

const {
  uploadEvidence,
  getCaseEvidence,
  deleteEvidence
} = require('../controllers/evidenceController');

const { protect, authorize, checkApproval } = require('../middleware/authMiddleware');
const { uploadSingle, processFileInfo } = require('../middleware/uploadMiddleware');

// All routes require advocate authentication
router.use(protect);
router.use(authorize('advocate'));
router.use(checkApproval);

// ✅ UPLOAD EVIDENCE (IMPORTANT)
router.post(
  '/',
  uploadSingle('evidence'),   // 👈 MUST MATCH POSTMAN KEY
  processFileInfo,
  uploadEvidence
);

// Get evidence by case
router.get('/case/:caseId', getCaseEvidence);

// Delete evidence
router.delete('/:id', deleteEvidence);

module.exports = router;
