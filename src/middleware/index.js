/**
 * Central Middleware Export
 * Exports all middleware functions from a single file
 */

// Authentication Middleware
const {
  protect,
  authorize,
  checkApproval,
  optionalAuth,
  isOwnerOrAdmin,
  verifyRefreshToken,
  checkPermissions
} = require('./authMiddleware');

// Role-based Middleware
const {
  authorizeRole,
  checkAdvocateApproval,
  checkOwnership,
  adminOrOwner,
  ownProfileOnly
} = require('./roleMiddleware');

// Error Handling Middleware
const {
  ErrorResponse,
  notFound,
  errorHandler,
  asyncHandler
} = require('./errorMiddleware');

// Upload Middleware
const {
  upload,
  uploadSingle,
  uploadMultiple,
  uploadFields,
  deleteFile,
  processFileInfo
} = require('./uploadMiddleware');

// Validation Middleware
const {
  validateRegistration,
  validateLogin,
  validateCase,
  validateTask,
  validatePayment,
  validateEvidence,
  validateObjectId,
  validateQueryParams,
  sanitizeInput,
  validateDateRange
} = require('./validationMiddleware');

module.exports = {
  // Auth
  protect,
  authorize,
  checkApproval,
  optionalAuth,
  isOwnerOrAdmin,
  verifyRefreshToken,
  checkPermissions,
  
  // Role
  authorizeRole,
  checkAdvocateApproval,
  checkOwnership,
  adminOrOwner,
  ownProfileOnly,
  
  // Error
  ErrorResponse,
  notFound,
  errorHandler,
  asyncHandler,
  
  // Upload
  upload,
  uploadSingle,
  uploadMultiple,
  uploadFields,
  deleteFile,
  processFileInfo,
  
  // Validation
  validateRegistration,
  validateLogin,
  validateCase,
  validateTask,
  validatePayment,
  validateEvidence,
  validateObjectId,
  validateQueryParams,
  sanitizeInput,
  validateDateRange
};