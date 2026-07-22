/**
 * ApiError — standalone class for throwing structured HTTP errors.
 *
 * Re-exported from error.middleware.js for backward compatibility, but
 * having it here allows models and services to import it cleanly without
 * pulling in the entire middleware chain.
 *
 * Usage:
 *   throw new ApiError(404, "User not found");
 *   throw new ApiError(400, "Validation failed", [{ field, message }]);
 */
class ApiError extends Error {
  constructor(status, message, errors = []) {
    super(message);
    this.status = status;
    this.errors = errors;
    this.isOperational = true;  // distinguishes known errors from bugs
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = ApiError;
