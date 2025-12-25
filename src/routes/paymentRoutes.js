const express = require('express');
const router = express.Router();

const {
  createPayment,
  getPayments,
  getPayment,
  updatePayment,
  recordPayment,
  deletePayment
} = require('../controllers/paymentController');

const { protect, authorize, checkApproval } = require('../middleware/authMiddleware');

// ===============================
// PROTECT ALL PAYMENT ROUTES
// ===============================
router.use(protect);

// ===============================
// BASE ROUTES: /api/payments
// ===============================
router.get(
  '/',
  authorize('advocate'),
  checkApproval,
  getPayments
);

router.post(
  '/',
  authorize('advocate'),
  checkApproval,
  createPayment
);

// ===============================
// PAYMENT BY ID
// ===============================
router.get('/:id', getPayment);

router.put(
  '/:id',
  authorize('advocate'),
  checkApproval,
  updatePayment
);

router.delete(
  '/:id',
  authorize('advocate'),
  checkApproval,
  deletePayment
);

// ===============================
// RECORD PAYMENT
// ===============================
router.post(
  '/:id/record',
  authorize('advocate'),
  checkApproval,
  recordPayment
);

module.exports = router;
