/**
 * Logger utility for console and file logging
 */

const fs = require("fs");
const path = require("path");

// Create logs directory if it doesn't exist
const logsDir = path.join(__dirname, "../logs");
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir);
}

const logFile = path.join(logsDir, "app.log");
const errorFile = path.join(logsDir, "error.log");

/**
 * Format timestamp for logs
 * @returns {string} Formatted timestamp
 */
const getTimestamp = () => {
  return new Date().toISOString();
};

/**
 * Log info message
 * @param {string} message - Log message
 * @param {object} data - Additional data
 */
const info = (message, data = {}) => {
  const log = `[${getTimestamp()}] INFO: ${message}`;
  console.log(log, data);
  
  fs.appendFileSync(logFile, log + "\n");
};

/**
 * Log error message
 * @param {string} message - Log message
 * @param {Error} error - Error object
 */
const error = (message, err = null) => {
  const errorMessage = `[${getTimestamp()}] ERROR: ${message}`;
  console.error(errorMessage, err?.message || "");
  
  fs.appendFileSync(errorFile, errorMessage + "\n");
  if (err?.stack) {
    fs.appendFileSync(errorFile, err.stack + "\n\n");
  }
};

/**
 * Log warning message
 * @param {string} message - Log message
 * @param {object} data - Additional data
 */
const warn = (message, data = {}) => {
  const log = `[${getTimestamp()}] WARN: ${message}`;
  console.warn(log, data);
  
  fs.appendFileSync(logFile, log + "\n");
};

/**
 * Log debug message
 * @param {string} message - Log message
 * @param {object} data - Additional data
 */
const debug = (message, data = {}) => {
  if (process.env.NODE_ENV === "development") {
    const log = `[${getTimestamp()}] DEBUG: ${message}`;
    console.log(log, data);
    
    fs.appendFileSync(logFile, log + "\n");
  }
};

module.exports = {
  info,
  error,
  warn,
  debug
};
