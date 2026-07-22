const rateLimit = require("express-rate-limit");

/**
 * Rate Limiter Middleware
 *
 * Three tiers as per API documentation:
 *  - Auth:    10 requests / 15 minutes per IP  (brute-force protection)
 *  - Payment: 5  requests / minute  per IP     (fraud protection)
 *  - API:     200 requests / minute per IP     (general throttle)
 *
 * Used in app.js and mounted per-router.
 */

const createLimiter = (windowMs, max, message) =>
  rateLimit({
    windowMs,
    max,
    standardHeaders: true,   // Return rate limit info in RateLimit-* headers
    legacyHeaders:   false,
    message: {
      success: false,
      status:  429,
      message
    },
    handler: (req, res, next, options) => {
      res.status(options.statusCode).json(options.message);
    }
  });

// 10 login/register attempts per 15 minutes per IP
const authLimiter = createLimiter(
  15 * 60 * 1000,
  10,
  "Too many auth attempts. Please try again after 15 minutes."
);

// 5 payment attempts per minute per IP
const paymentLimiter = createLimiter(
  60 * 1000,
  5,
  "Too many payment requests. Please slow down."
);

// 200 general API requests per minute per IP
const apiLimiter = createLimiter(
  60 * 1000,
  200,
  "Too many requests. Please slow down."
);

// OTP specific: 3 per 10 minutes (stricter)
const otpLimiter = createLimiter(
  10 * 60 * 1000,
  3,
  "Too many OTP requests. Please wait 10 minutes."
);

module.exports = { authLimiter, paymentLimiter, apiLimiter, otpLimiter };
