/**
 * asyncHandler — wraps async route handlers so unhandled promise rejections
 * are forwarded to Express's central error handler via next(err).
 *
 * Usage:
 *   router.get("/path", asyncHandler(async (req, res) => { ... }));
 *
 * Eliminates the need for try/catch in every controller function.
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
