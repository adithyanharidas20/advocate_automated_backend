const express = require('express');
const router = express.Router();
const {
  getDashboard,
  getCases,
  getCase,
  createCase,
  updateCase,
  deleteCase,
  getClients,
  getJuniors,
  addJunior
} = require('../controllers/advocateController');
const { protect, authorize, checkApproval } = require('../middleware/authMiddleware');
const { validateCase } = require('../middleware/validationMiddleware');

// All routes require advocate role
router.use(protect);
router.use(authorize('advocate'));
router.use(checkApproval);

router.get('/dashboard', getDashboard);
router.get('/cases', getCases);
router.post('/cases', validateCase, createCase);
router.get('/cases/:id', getCase);
router.put('/cases/:id', updateCase);
router.delete('/cases/:id', deleteCase);
router.get('/clients', getClients);
router.get('/juniors', getJuniors);
router.post('/juniors', addJunior);

module.exports = router;