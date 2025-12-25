/**
 * Role-based Access Control Middleware
 * Restricts access to routes based on user roles
 */

// Middleware to check if user has required role
exports.authorizeRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required role: ${roles.join(' or ')}. Your role: ${req.user.role}`
      });
    }

    next();
  };
};

// Middleware to check if advocate is approved
exports.checkAdvocateApproval = (req, res, next) => {
  if (req.user.role === 'advocate' && !req.user.isApproved) {
    return res.status(403).json({
      success: false,
      message: 'Your advocate account is pending admin approval. Please wait for approval to access this feature.'
    });
  }
  next();
};

// Middleware to check if user owns the resource
exports.checkOwnership = (resourceType) => {
  return async (req, res, next) => {
    try {
      const resourceId = req.params.id;
      let resource;

      switch (resourceType) {
        case 'case':
          const Case = require('../models/Case');
          resource = await Case.findById(resourceId);
          
          if (!resource) {
            return res.status(404).json({
              success: false,
              message: 'Case not found'
            });
          }

          // Check if user is advocate, client, or assigned junior
          const isAdvocate = resource.advocate.toString() === req.user.id;
          const isClient = resource.client.toString() === req.user.id;
          const isJunior = resource.juniorAdvocates.some(
            id => id.toString() === req.user.id
          );

          if (!isAdvocate && !isClient && !isJunior) {
            return res.status(403).json({
              success: false,
              message: 'Access denied. You do not have permission to access this case.'
            });
          }
          break;

        case 'payment':
          const Payment = require('../models/Payment');
          resource = await Payment.findById(resourceId);
          
          if (!resource) {
            return res.status(404).json({
              success: false,
              message: 'Payment not found'
            });
          }

          const isPaymentAdvocate = resource.advocate.toString() === req.user.id;
          const isPaymentClient = resource.client.toString() === req.user.id;

          if (!isPaymentAdvocate && !isPaymentClient) {
            return res.status(403).json({
              success: false,
              message: 'Access denied. You do not have permission to access this payment.'
            });
          }
          break;

        case 'task':
          const Task = require('../models/Task');
          resource = await Task.findById(resourceId);
          
          if (!resource) {
            return res.status(404).json({
              success: false,
              message: 'Task not found'
            });
          }

          const isTaskAssigner = resource.assignedBy.toString() === req.user.id;
          const isTaskAssignee = resource.assignedTo.toString() === req.user.id;

          if (!isTaskAssigner && !isTaskAssignee) {
            return res.status(403).json({
              success: false,
              message: 'Access denied. You do not have permission to access this task.'
            });
          }
          break;

        default:
          return res.status(400).json({
            success: false,
            message: 'Invalid resource type'
          });
      }

      req.resource = resource;
      next();
    } catch (error) {
      console.error('Ownership check error:', error);
      res.status(500).json({
        success: false,
        message: 'Error checking resource ownership',
        error: error.message
      });
    }
  };
};

// Middleware to check admin or owner access
exports.adminOrOwner = (ownerField = 'user') => {
  return (req, res, next) => {
    const isAdmin = req.user.role === 'admin';
    const isOwner = req.user.id === req.params.id || 
                    (req.body && req.user.id === req.body[ownerField]);

    if (!isAdmin && !isOwner) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin or owner access required.'
      });
    }

    next();
  };
};

// Middleware to restrict access to own profile only
exports.ownProfileOnly = (req, res, next) => {
  if (req.user.role !== 'admin' && req.user.id !== req.params.id) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. You can only access your own profile.'
    });
  }
  next();
};