const express = require('express');
const router = express.Router();
const {
  createTask,
  getTasks,
  getTask,
  updateTask,
  deleteTask,
  getTaskStatistics
} = require('../controllers/taskController');
const { protect, authorize, checkApproval } = require('../middleware/authMiddleware');
const { validateTask } = require('../middleware/validationMiddleware');

// All routes require advocate role
router.use(protect);
router.use(authorize('advocate'));
router.use(checkApproval);

router.get('/statistics', getTaskStatistics);
router.route('/')
  .get(getTasks)
  .post(validateTask, createTask);

router.route('/:id')
  .get(getTask)
  .put(updateTask)
  .delete(deleteTask);

module.exports = router;