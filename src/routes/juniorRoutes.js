const express = require('express');
const router = express.Router();
const {
  getDashboard,
  getTasks,
  getTask,
  updateTask,
  completeTask,
  getAssignedCases,
  getCaseDetails,
  getSeniorAdvocate
} = require('../controllers/juniorController');
const { protect, authorize } = require('../middleware/authMiddleware');

// All routes require junior role
router.use(protect);
router.use(authorize('junior'));

router.get('/dashboard', getDashboard);
router.get('/tasks', getTasks);
router.get('/tasks/:id', getTask);
router.put('/tasks/:id', updateTask);
router.put('/tasks/:id/complete', completeTask);
router.get('/cases', getAssignedCases);
router.get('/cases/:id', getCaseDetails);
router.get('/senior', getSeniorAdvocate);

module.exports = router;