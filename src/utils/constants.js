/**
 * User Roles
 */
const USER_ROLES = {
  ADMIN: 'admin',
  ADVOCATE: 'advocate',
  CLIENT: 'client',
  JUNIOR_ADVOCATE: 'junior_advocate'
};

/**
 * Case Types
 */
const CASE_TYPES = {
  CIVIL: 'civil',
  CRIMINAL: 'criminal',
  FAMILY: 'family',
  CORPORATE: 'corporate',
  PROPERTY: 'property',
  OTHER: 'other'
};

/**
 * Case Status
 */
const CASE_STATUS = {
  PENDING: 'pending',
  ONGOING: 'ongoing',
  CLOSED: 'closed',
  WON: 'won',
  LOST: 'lost'
};

/**
 * Case Priority
 */
const CASE_PRIORITY = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  URGENT: 'urgent'
};

/**
 * Appointment Types
 */
const APPOINTMENT_TYPES = {
  CONSULTATION: 'consultation',
  CASE_DISCUSSION: 'case_discussion',
  DOCUMENT_REVIEW: 'document_review',
  OTHER: 'other'
};

/**
 * Appointment Status
 */
const APPOINTMENT_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled'
};

/**
 * Payment Methods
 */
const PAYMENT_METHODS = {
  CASH: 'cash',
  CARD: 'card',
  UPI: 'upi',
  NETBANKING: 'netbanking',
  CHEQUE: 'cheque'
};

/**
 * Payment Status
 */
const PAYMENT_STATUS = {
  PENDING: 'pending',
  COMPLETED: 'completed',
  FAILED: 'failed',
  REFUNDED: 'refunded'
};

/**
 * Task Status
 */
const TASK_STATUS = {
  PENDING: 'pending',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled'
};

/**
 * Task Priority
 */
const TASK_PRIORITY = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  URGENT: 'urgent'
};

/**
 * Evidence Types
 */
const EVIDENCE_TYPES = {
  DOCUMENT: 'document',
  PHOTO: 'photo',
  VIDEO: 'video',
  AUDIO: 'audio',
  OTHER: 'other'
};

/**
 * Advocate Status
 */
const ADVOCATE_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  SUSPENDED: 'suspended'
};

/**
 * Document Categories
 */
const DOCUMENT_CATEGORIES = {
  LEGAL_NOTICE: 'legal_notice',
  CONTRACT: 'contract',
  COURT_ORDER: 'court_order',
  EVIDENCE: 'evidence',
  CORRESPONDENCE: 'correspondence',
  OTHER: 'other'
};

/**
 * Invoice Status
 */
const INVOICE_STATUS = {
  DRAFT: 'draft',
  SENT: 'sent',
  PAID: 'paid',
  OVERDUE: 'overdue',
  CANCELLED: 'cancelled'
};

/**
 * Notification Types
 */
const NOTIFICATION_TYPES = {
  CASE_UPDATE: 'case_update',
  APPOINTMENT: 'appointment',
  PAYMENT: 'payment',
  TASK_ASSIGNED: 'task_assigned',
  DOCUMENT_UPLOADED: 'document_uploaded',
  SYSTEM: 'system'
};

/**
 * HTTP Status Codes
 */
const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  INTERNAL_SERVER_ERROR: 500
};

/**
 * Error Messages
 */
const ERROR_MESSAGES = {
  SERVER_ERROR: 'Internal server error',
  UNAUTHORIZED: 'Unauthorized access',
  FORBIDDEN: 'Access forbidden',
  NOT_FOUND: 'Resource not found',
  VALIDATION_ERROR: 'Validation error',
  INVALID_CREDENTIALS: 'Invalid email or password',
  USER_EXISTS: 'User already exists',
  CASE_NOT_FOUND: 'Case not found',
  CLIENT_NOT_FOUND: 'Client not found',
  ADVOCATE_NOT_FOUND: 'Advocate not found',
  APPOINTMENT_NOT_FOUND: 'Appointment not found',
  PAYMENT_FAILED: 'Payment failed',
  FILE_UPLOAD_ERROR: 'File upload failed',
  INVALID_TOKEN: 'Invalid or expired token'
};

/**
 * Success Messages
 */
const SUCCESS_MESSAGES = {
  REGISTRATION_SUCCESS: 'Registration successful',
  LOGIN_SUCCESS: 'Login successful',
  LOGOUT_SUCCESS: 'Logout successful',
  PROFILE_UPDATED: 'Profile updated successfully',
  CASE_CREATED: 'Case created successfully',
  CASE_UPDATED: 'Case updated successfully',
  CASE_DELETED: 'Case deleted successfully',
  APPOINTMENT_BOOKED: 'Appointment booked successfully',
  PAYMENT_SUCCESS: 'Payment completed successfully',
  TASK_ASSIGNED: 'Task assigned successfully',
  TASK_UPDATED: 'Task updated successfully',
  FILE_UPLOADED: 'File uploaded successfully',
  ADVOCATE_APPROVED: 'Advocate approved successfully',
  ADVOCATE_REJECTED: 'Advocate rejected'
};

/**
 * Pagination Defaults
 */
const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 10,
  MAX_LIMIT: 100
};

/**
 * File Upload Limits
 */
const FILE_LIMITS = {
  MAX_SIZE: 10 * 1024 * 1024, // 10MB
  ALLOWED_TYPES: ['jpeg', 'jpg', 'png', 'pdf', 'doc', 'docx', 'txt', 'xls', 'xlsx']
};

/**
 * Date Formats
 */
const DATE_FORMATS = {
  DISPLAY: 'DD/MM/YYYY',
  DISPLAY_WITH_TIME: 'DD/MM/YYYY HH:mm',
  DATABASE: 'YYYY-MM-DD',
  DATABASE_WITH_TIME: 'YYYY-MM-DD HH:mm:ss'
};

/**
 * Regex Patterns
 */
const REGEX = {
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PHONE: /^[0-9]{10}$/,
  PINCODE: /^[0-9]{6}$/,
  ALPHANUMERIC: /^[a-zA-Z0-9]+$/
};

module.exports = {
  USER_ROLES,
  CASE_TYPES,
  CASE_STATUS,
  CASE_PRIORITY,
  APPOINTMENT_TYPES,
  APPOINTMENT_STATUS,
  PAYMENT_METHODS,
  PAYMENT_STATUS,
  TASK_STATUS,
  TASK_PRIORITY,
  EVIDENCE_TYPES,
  ADVOCATE_STATUS,
  DOCUMENT_CATEGORIES,
  INVOICE_STATUS,
  NOTIFICATION_TYPES,
  HTTP_STATUS,
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
  PAGINATION,
  FILE_LIMITS,
  DATE_FORMATS,
  REGEX
};