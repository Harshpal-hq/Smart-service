/**
 * Global Error Handling Middleware
 */

class ApiError extends Error {
  constructor(status, message, errors = []) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

const errorHandler = (err, req, res, next) => {
  const error = {
    status: err.status || 500,
    message: err.message || "Internal Server Error",
    ...(process.env.NODE_ENV === "development" && { stack: err.stack })
  };

  // Handle MongoDB validation errors
  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map(e => e.message);
    return res.status(400).json({
      status: 400,
      message: "Validation Error",
      errors: messages
    });
  }

  // Handle MongoDB duplicate key errors
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern)[0];
    return res.status(409).json({
      status: 409,
      message: `${field} already exists`,
      field
    });
  }

  // Handle JWT errors
  if (err.name === "JsonWebTokenError") {
    return res.status(401).json({
      status: 401,
      message: "Invalid token"
    });
  }

  if (err.name === "TokenExpiredError") {
    return res.status(401).json({
      status: 401,
      message: "Token expired"
    });
  }

  // Handle MongoDB Cast errors
  if (err.name === "CastError") {
    return res.status(400).json({
      status: 400,
      message: "Invalid ID format"
    });
  }

  res.status(error.status).json(error);
};

module.exports = { ApiError, errorHandler };
