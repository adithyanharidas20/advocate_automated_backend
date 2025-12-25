const Joi = require('joi');

/**
 * User Registration Validation
 */
const registerValidation = Joi.object({
  name: Joi.string().min(3).max(100).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  phone: Joi.string().pattern(/^[0-9]{10}$/).required(),
  role: Joi.string().valid('advocate', 'client', 'junior_advocate').required(),
  address: Joi.string().optional(),
  barCouncilNumber: Joi.string().when('role', {
    is: 'advocate',
    then: Joi.required(),
    otherwise: Joi.optional()
  }),
  specialization: Joi.string().when('role', {
    is: 'advocate',
    then: Joi.required(),
    otherwise: Joi.optional()
  }),
  experience: Joi.number().when('role', {
    is: 'advocate',
    then: Joi.required(),
    otherwise: Joi.optional()
  })
});

/**
 * User Login Validation
 */
const loginValidation = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});

/**
 * Case Creation Validation
 */
const caseValidation = Joi.object({
  caseNumber: Joi.string().required(),
  caseTitle: Joi.string().min(5).max(200).required(),
  caseType: Joi.string().valid('civil', 'criminal', 'family', 'corporate', 'property', 'other').required(),
  clientId: Joi.string().required(),
  description: Joi.string().required(),
  filingDate: Joi.date().required(),
  courtName: Joi.string().required(),
  status: Joi.string().valid('pending', 'ongoing', 'closed', 'won', 'lost').default('pending'),
  nextHearingDate: Joi.date().optional(),
  priority: Joi.string().valid('low', 'medium', 'high', 'urgent').default('medium')
});

/**
 * Case Update Validation
 */
const caseUpdateValidation = Joi.object({
  caseTitle: Joi.string().min(5).max(200).optional(),
  caseType: Joi.string().valid('civil', 'criminal', 'family', 'corporate', 'property', 'other').optional(),
  description: Joi.string().optional(),
  status: Joi.string().valid('pending', 'ongoing', 'closed', 'won', 'lost').optional(),
  nextHearingDate: Joi.date().optional(),
  priority: Joi.string().valid('low', 'medium', 'high', 'urgent').optional(),
  courtName: Joi.string().optional()
});

/**
 * Appointment Booking Validation
 */
const appointmentValidation = Joi.object({
  advocateId: Joi.string().required(),
  appointmentDate: Joi.date().greater('now').required(),
  description: Joi.string().min(10).required(),
  appointmentType: Joi.string().valid('consultation', 'case_discussion', 'document_review', 'other').required()
});

/**
 * Payment Validation
 */
const paymentValidation = Joi.object({
  caseId: Joi.string().required(),
  amount: Joi.number().positive().required(),
  paymentMethod: Joi.string().valid('cash', 'card', 'upi', 'netbanking', 'cheque').required(),
  transactionId: Joi.string().optional(),
  paymentDate: Joi.date().default(Date.now),
  description: Joi.string().optional()
});

/**
 * Junior Advocate Task Validation
 */
const taskValidation = Joi.object({
  caseId: Joi.string().required(),
  juniorAdvocateId: Joi.string().required(),
  taskTitle: Joi.string().min(5).max(200).required(),
  taskDescription: Joi.string().required(),
  deadline: Joi.date().greater('now').required(),
  priority: Joi.string().valid('low', 'medium', 'high', 'urgent').default('medium')
});

/**
 * Task Update Validation
 */
const taskUpdateValidation = Joi.object({
  status: Joi.string().valid('pending', 'in_progress', 'completed', 'cancelled').optional(),
  progress: Joi.number().min(0).max(100).optional(),
  notes: Joi.string().optional()
});

/**
 * Evidence Upload Validation
 */
const evidenceValidation = Joi.object({
  caseId: Joi.string().required(),
  evidenceType: Joi.string().valid('document', 'photo', 'video', 'audio', 'other').required(),
  title: Joi.string().required(),
  description: Joi.string().optional(),
  category: Joi.string().optional()
});

/**
 * Client Profile Update Validation
 */
const clientUpdateValidation = Joi.object({
  name: Joi.string().min(3).max(100).optional(),
  phone: Joi.string().pattern(/^[0-9]{10}$/).optional(),
  address: Joi.string().optional(),
  city: Joi.string().optional(),
  state: Joi.string().optional(),
  pincode: Joi.string().pattern(/^[0-9]{6}$/).optional()
});

/**
 * Advocate Profile Update Validation
 */
const advocateUpdateValidation = Joi.object({
  name: Joi.string().min(3).max(100).optional(),
  phone: Joi.string().pattern(/^[0-9]{10}$/).optional(),
  address: Joi.string().optional(),
  specialization: Joi.string().optional(),
  experience: Joi.number().optional(),
  about: Joi.string().max(500).optional(),
  consultationFee: Joi.number().positive().optional()
});

/**
 * Invoice Generation Validation
 */
const invoiceValidation = Joi.object({
  clientId: Joi.string().required(),
  caseId: Joi.string().required(),
  items: Joi.array().items(
    Joi.object({
      description: Joi.string().required(),
      amount: Joi.number().positive().required()
    })
  ).min(1).required(),
  dueDate: Joi.date().greater('now').required(),
  notes: Joi.string().optional()
});

/**
 * Validate request data
 */
const validate = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, { abortEarly: false });
    
    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));
      
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors
      });
    }
    
    req.validatedData = value;
    next();
  };
};

module.exports = {
  registerValidation,
  loginValidation,
  caseValidation,
  caseUpdateValidation,
  appointmentValidation,
  paymentValidation,
  taskValidation,
  taskUpdateValidation,
  evidenceValidation,
  clientUpdateValidation,
  advocateUpdateValidation,
  invoiceValidation,
  validate
};