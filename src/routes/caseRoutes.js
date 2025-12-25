const express = require('express');
const router = express.Router();

const {
  createCase,   
  getCases,       // ✅ ADDED
  addCaseHistory,
  updateCaseStatus,
  getCaseStatistics
} = require('../controllers/caseController');

const {
  protect,
  authorize,
  checkApproval
} = require('../middleware/authMiddleware');

/* =====================================================
   MIDDLEWARES
===================================================== */
router.use(protect);
router.use(authorize('advocate'));
router.use(checkApproval);

/* =====================================================
   ROUTES
===================================================== */

// ✅ ADD CASE
// POST /api/cases
router.post('/', createCase);

// GET /api/cases/statistics
router.get('/statistics', getCaseStatistics);

// POST /api/cases/:id/history
router.post('/:id/history', addCaseHistory);

// PUT /api/cases/:id/status
router.put('/:id/status', updateCaseStatus);
router.get('/', getCases);

module.exports = router;
