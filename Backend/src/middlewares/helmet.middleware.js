const helmet = require("helmet");

/**
 * Helmet Security Middleware Configuration
 *
 * Replaces the manual header setting in app.js with a properly
 * configured helmet instance that handles:
 *   - Content Security Policy
 *   - X-Frame-Options
 *   - X-Content-Type-Options
 *   - X-XSS-Protection
 *   - HSTS
 *   - Referrer-Policy
 *   - Permissions-Policy
 *
 * Used in: app.js (applied before all routes)
 */
const helmetConfig = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc:  ["'self'"],
      styleSrc:   ["'self'", "'unsafe-inline'"],
      imgSrc:     ["'self'", "data:", "https://res.cloudinary.com"],
      connectSrc: ["'self'"],
      fontSrc:    ["'self'"],
      objectSrc:  ["'none'"],
      frameSrc:   ["'none'"]
    }
  },
  crossOriginEmbedderPolicy: false, // Allow Cloudinary images
  hsts: {
    maxAge:            31536000,
    includeSubDomains: true,
    preload:           true
  }
});

module.exports = helmetConfig;
