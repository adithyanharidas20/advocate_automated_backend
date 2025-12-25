/**
 * Request Validation Middleware
 * Validates incoming request data
 */

// Email validation regex
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Phone validation regex (basic international format)
const phoneRegex = /^[+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,9}$/;

// Password validation (min 6 chars, at least 1 letter and 1 number)
const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&]{6,}$/;

// Validate registration data
exports.validateRegistration = (req, res, next) => {
  const { name, email, password, role, phone } = req.body;
  const errors = [];

  // Validate name
  if (!name || name.trim().length < 2) {
    errors.push('Name must be at least 2 characters long');
  }

  // Validate email
  if (!email || !emailRegex.test(email)) {
    errors.push('Please provide a valid email address');
  }

  // Validate password
  if (!password || password.length < 6) {
    errors.push('Password must be at least 6 characters long');
  }

  if (!passwordRegex.test(password)) {
    errors.push('Password must contain at least one letter and one number');
  }

  // Validate role
  const validRoles = ['admin', 'advocate', 'client', 'junior'];
  if (!role || !validRoles.includes(role)) {
    errors.push('Invalid role. Must be: admin, advocate, client, or junior');
  }

  // Validate advocate-specific fields
  if (role === 'advocate') {
    const { licenseNumber, specialization } = req.body;
    
    if (!licenseNumber || licenseNumber.trim().length < 3) {
      errors.push('License number is required for advocates');
    }
    
    if (!specialization || specialization.trim().length < 2) {
      errors.push('Specialization is required for advocates');
    }
  }

  // Validate phone (optional but if provided, must be valid)
  if (phone && !phoneRegex.test(phone)) {
    errors.push('Please provide a valid phone number');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }

  next();
};

// Validate login data
exports.validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  const errors = [];

  if (!email || !emailRegex.test(email)) {
    errors.push('Please provide a valid email address');
  }

  if (!password || password.length < 6) {
    errors.push('Password must be at least 6 characters long');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }

  next();
};

// Validate case creation
exports.validateCase = (req, res, next) => {
  const { title, description, caseType, client } = req.body;
  const errors = [];

  if (!title || title.trim().length < 3) {
    errors.push('Case title must be at least 3 characters long');
  }

  if (!description || description.trim().length < 10) {
    errors.push('Case description must be at least 10 characters long');
  }

  const validCaseTypes = ['Criminal', 'Civil', 'Corporate', 'Family', 'Property', 'Labour', 'Other'];
  if (!caseType || !validCaseTypes.includes(caseType)) {
    errors.push('Invalid case type');
  }

  if (!client) {
    errors.push('Client ID is required');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }

  next();
};

// Validate task creation
exports.validateTask = (req, res, next) => {
  const { title, description, caseId, assignedTo, deadline } = req.body;
  const errors = [];

  if (!title || title.trim().length < 3) {
    errors.push('Task title must be at least 3 characters long');
  }

  if (!description || description.trim().length < 5) {
    errors.push('Task description must be at least 5 characters long');
  }

  if (!caseId) {
    errors.push('Case ID is required');
  }

  if (!assignedTo) {
    errors.push('Assigned user ID is required');
  }

  if (!deadline) {
    errors.push('Deadline is required');
  } else {
    const deadlineDate = new Date(deadline);
    if (isNaN(deadlineDate.getTime())) {
      errors.push('Invalid deadline date format');
    } else if (deadlineDate < new Date()) {
      errors.push('Deadline cannot be in the past');
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }

  next();
};

// Validate payment creation
exports.validatePayment = (req, res, next) => {
  const { caseId, clientId, amount, description } = req.body;
  const errors = [];

  if (!caseId) {
    errors.push('Case ID is required');
  }

  if (!clientId) {
    errors.push('Client ID is required');
  }

  if (!amount || amount <= 0) {
    errors.push('Amount must be greater than 0');
  }

  if (amount > 10000000) {
    errors.push('Amount exceeds maximum limit');
  }

  if (!description || description.trim().length < 5) {
    errors.push('Payment description must be at least 5 characters long');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }

  next();
};

// Validate evidence upload
exports.validateEvidence = (req, res, next) => {
  const { caseId, title, category } = req.body;
  const errors = [];

  if (!caseId) {
    errors.push('Case ID is required');
  }

  if (!title || title.trim().length < 3) {
    errors.push('Evidence title must be at least 3 characters long');
  }

  const validCategories = ['Document', 'Photo', 'Video', 'Audio', 'Physical', 'Digital', 'Witness Statement', 'Other'];
  if (!category || !validCategories.includes(category)) {
    errors.push('Invalid evidence category');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }

  next();
};

// Validate MongoDB ObjectId
exports.validateObjectId = (paramName = 'id') => {
  return (req, res, next) => {
    const id = req.params[paramName];
    const mongoose = require('mongoose');

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: `Invalid ${paramName} format`
      });
    }

    next();
  };
};

// Validate query parameters
exports.validateQueryParams = (allowedParams) => {
  return (req, res, next) => {
    const queryKeys = Object.keys(req.query);
    const invalidParams = queryKeys.filter(key => !allowedParams.includes(key));

    if (invalidParams.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Invalid query parameters: ${invalidParams.join(', ')}`,
        allowedParams
      });
    }

    next();
  };
};

// Sanitize input to prevent XSS
exports.sanitizeInput = (req, res, next) => {
  const sanitize = (obj) => {
    for (let key in obj) {
      if (typeof obj[key] === 'string') {
        // Remove potential XSS patterns
        obj[key] = obj[key]
          .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
          .replace(/javascript:/gi, '')
          .replace(/on\w+\s*=/gi, '');
      } else if (typeof obj[key] === 'object' && obj[key] !== null) {
        sanitize(obj[key]);
      }
    }
  };

  if (req.body) sanitize(req.body);
  if (req.query) sanitize(req.query);
  if (req.params) sanitize(req.params);

  next();
};

// Validate date range
exports.validateDateRange = (req, res, next) => {
  const { startDate, endDate } = req.query;

  if (startDate && endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Invalid date format'
      });
    }

    if (start > end) {
      return res.status(400).json({
        success: false,
        message: 'Start date must be before end date'
      });
    }
  }

  next();
};