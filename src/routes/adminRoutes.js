const express = require('express');
const router = express.Router();
const {
  getPendingAdvocates,
  approveAdvocate,
  rejectAdvocate,
  getAllAdvocates,
  getPlatformStats,
  getAllUsers,
  deleteUser
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

// All routes require admin role
router.use(protect);
router.use(authorize('admin'));

router.get('/advocates/pending', getPendingAdvocates);
router.put('/advocates/:id/approve', approveAdvocate);
router.put('/advocates/:id/reject', rejectAdvocate);
router.get('/advocates', getAllAdvocates);
router.get('/stats', getPlatformStats);
router.get('/users', getAllUsers);
router.delete('/users/:id', deleteUser);

module.exports = router;