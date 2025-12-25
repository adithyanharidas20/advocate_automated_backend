const express = require('express');
const router = express.Router();
const {
  searchAdvocates,
  getAdvocateDetails,
  bookAppointment,
  getMyCases,
  getCaseDetails,
  getPaymentHistory,
  makePayment,
  getDashboard
} = require('../controllers/clientController');
const { protect, authorize } = require('../middleware/authMiddleware');

// All routes require client role
router.use(protect);
router.use(authorize('client'));

router.get('/dashboard', getDashboard);
router.get('/advocates/search', searchAdvocates);
router.get('/advocates/:id', getAdvocateDetails);
router.post('/appointments', bookAppointment);
router.get('/cases', getMyCases);
router.get('/cases/:id', getCaseDetails);
router.get('/payments', getPaymentHistory);
router.post('/payments/:paymentId/pay', makePayment);

module.exports = router;