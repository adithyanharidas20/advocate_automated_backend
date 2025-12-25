/**
 * Success Response
 * @param {Object} res - Express response object
 * @param {String} message - Success message
 * @param {Object} data - Response data
 * @param {Number} statusCode - HTTP status code
 */
const successResponse = (res, message, data = null, statusCode = 200) => {
  const response = {
    success: true,
    message
  };

  if (data !== null) {
    response.data = data;
  }

  return res.status(statusCode).json(response);
};

/**
 * Error Response
 * @param {Object} res - Express response object
 * @param {String} message - Error message
 * @param {Number} statusCode - HTTP status code
 * @param {Object} errors - Detailed errors (optional)
 */
const errorResponse = (res, message, statusCode = 500, errors = null) => {
  const response = {
    success: false,
    message
  };

  if (errors) {
    response.errors = errors;
  }

  return res.status(statusCode).json(response);
};

/**
 * Created Response (201)
 */
const createdResponse = (res, message, data) => {
  return successResponse(res, message, data, 201);
};

/**
 * No Content Response (204)
 */
const noContentResponse = (res) => {
  return res.status(204).send();
};

/**
 * Bad Request Response (400)
 */
const badRequestResponse = (res, message, errors = null) => {
  return errorResponse(res, message, 400, errors);
};

/**
 * Unauthorized Response (401)
 */
const unauthorizedResponse = (res, message = 'Unauthorized access') => {
  return errorResponse(res, message, 401);
};

/**
 * Forbidden Response (403)
 */
const forbiddenResponse = (res, message = 'Access forbidden') => {
  return errorResponse(res, message, 403);
};

/**
 * Not Found Response (404)
 */
const notFoundResponse = (res, message = 'Resource not found') => {
  return errorResponse(res, message, 404);
};

/**
 * Conflict Response (409)
 */
const conflictResponse = (res, message) => {
  return errorResponse(res, message, 409);
};

/**
 * Internal Server Error Response (500)
 */
const serverErrorResponse = (res, message = 'Internal server error', error = null) => {
  if (process.env.NODE_ENV === 'development' && error) {
    return errorResponse(res, message, 500, { error: error.message, stack: error.stack });
  }
  return errorResponse(res, message, 500);
};

/**
 * Paginated Response
 * @param {Object} res - Express response object
 * @param {String} message - Success message
 * @param {Array} data - Array of data
 * @param {Number} page - Current page
 * @param {Number} limit - Items per page
 * @param {Number} total - Total items count
 */
const paginatedResponse = (res, message, data, page, limit, total) => {
  const totalPages = Math.ceil(total / limit);
  
  return res.status(200).json({
    success: true,
    message,
    data,
    pagination: {
      currentPage: page,
      totalPages,
      totalItems: total,
      itemsPerPage: limit,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1
    }
  });
};

/**
 * Validation Error Response
 */
const validationErrorResponse = (res, errors) => {
  return res.status(422).json({
    success: false,
    message: 'Validation failed',
    errors
  });
};

/**
 * Custom Response
 */
const customResponse = (res, statusCode, data) => {
  return res.status(statusCode).json(data);
};

/**
 * File Upload Success Response
 */
const fileUploadResponse = (res, message, fileData) => {
  return successResponse(res, message, {
    file: fileData
  }, 201);
};

/**
 * Bulk Operation Response
 */
const bulkOperationResponse = (res, message, successCount, failCount, details = null) => {
  const response = {
    success: true,
    message,
    results: {
      successful: successCount,
      failed: failCount,
      total: successCount + failCount
    }
  };

  if (details) {
    response.details = details;
  }

  return res.status(200).json(response);
};

module.exports = {
  successResponse,
  errorResponse,
  createdResponse,
  noContentResponse,
  badRequestResponse,
  unauthorizedResponse,
  forbiddenResponse,
  notFoundResponse,
  conflictResponse,
  serverErrorResponse,
  paginatedResponse,
  validationErrorResponse,
  customResponse,
  fileUploadResponse,
  bulkOperationResponse
};