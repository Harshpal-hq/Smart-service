/**
 * Authentication Request Validators
 */

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validate registration data (name + password with optional email)
 * @param {object} data - Request body data
 * @returns {Array} Array of validation errors
 */
const validateRegister = async (data) => {
  const errors = [];

  // Name validation (required)
  if (!data.name || data.name.trim() === "") {
    errors.push({
      field: "name",
      message: "Name is required"
    });
  } else if (data.name.length < 2) {
    errors.push({
      field: "name",
      message: "Name must be at least 2 characters"
    });
  }

  // Password validation (required)
  if (!data.password) {
    errors.push({
      field: "password",
      message: "Password is required"
    });
  } else if (data.password.length < 6) {
    errors.push({
      field: "password",
      message: "Password must be at least 6 characters"
    });
  }

  // Email validation (optional, but must be valid format if provided)
  if (data.email && !emailRegex.test(data.email)) {
    errors.push({
      field: "email",
      message: "Invalid email format"
    });
  }

  return errors;
};

/**
 * Validate provider registration data
 * @param {object} data - Request body data
 * @returns {Array} Array of validation errors
 */
const validateProviderRegister = async (data) => {
  const errors = [];

  // Name validation (required)
  if (!data.name || data.name.trim() === "") {
    errors.push({
      field: "name",
      message: "Name is required"
    });
  } else if (data.name.length < 2) {
    errors.push({
      field: "name",
      message: "Name must be at least 2 characters"
    });
  }

  // Password validation (required)
  if (!data.password) {
    errors.push({
      field: "password",
      message: "Password is required"
    });
  } else if (data.password.length < 6) {
    errors.push({
      field: "password",
      message: "Password must be at least 6 characters"
    });
  }

  // Email validation (optional, but must be valid format if provided)
  if (data.email && !emailRegex.test(data.email)) {
    errors.push({
      field: "email",
      message: "Invalid email format"
    });
  }

  // Phone validation (optional, but must be valid format if provided)
  if (data.phone) {
    const phoneRegex = /^[0-9\+\-\s\(\)]{10,}$/;
    if (!phoneRegex.test(data.phone)) {
      errors.push({
        field: "phone",
        message: "Invalid phone format"
      });
    }
  }

  return errors;
};

/**
 * Validate login data (email + password)
 * @param {object} data - Request body data
 * @returns {Array} Array of validation errors
 */
const validateLogin = async (data) => {
  const errors = [];

  if (!data.email) {
    errors.push({
      field: "email",
      message: "Email is required"
    });
  } else if (!emailRegex.test(data.email)) {
    errors.push({
      field: "email",
      message: "Invalid email format"
    });
  }

  if (!data.password) {
    errors.push({
      field: "password",
      message: "Password is required"
    });
  } else if (data.password.length < 6) {
    errors.push({
      field: "password",
      message: "Password must be at least 6 characters"
    });
  }

  return errors;
};

/**
 * Validate OTP login data (email + OTP)
 * @param {object} data - Request body data
 * @returns {Array} Array of validation errors
 */
const validateOTPLogin = async (data) => {
  const errors = [];

  if (!data.email) {
    errors.push({
      field: "email",
      message: "Email is required"
    });
  } else if (!emailRegex.test(data.email)) {
    errors.push({
      field: "email",
      message: "Invalid email format"
    });
  }

  if (!data.otp) {
    errors.push({
      field: "otp",
      message: "OTP is required"
    });
  } else if (!/^\d{6}$/.test(data.otp.toString())) {
    errors.push({
      field: "otp",
      message: "OTP must be 6 digits"
    });
  }

  return errors;
};

/**
 * Validate OTP registration data (email + OTP + name + password)
 * @param {object} data - Request body data
 * @returns {Array} Array of validation errors
 */
const validateOTPRegistration = async (data) => {
  const errors = [];

  // Email validation (required)
  if (!data.email) {
    errors.push({
      field: "email",
      message: "Email is required"
    });
  } else if (!emailRegex.test(data.email)) {
    errors.push({
      field: "email",
      message: "Invalid email format"
    });
  }

  // OTP validation (required)
  if (!data.otp) {
    errors.push({
      field: "otp",
      message: "OTP is required"
    });
  } else if (!/^\d{6}$/.test(data.otp.toString())) {
    errors.push({
      field: "otp",
      message: "OTP must be 6 digits"
    });
  }

  // Name validation (required)
  if (!data.name || data.name.trim() === "") {
    errors.push({
      field: "name",
      message: "Name is required"
    });
  } else if (data.name.length < 2) {
    errors.push({
      field: "name",
      message: "Name must be at least 2 characters"
    });
  }

  // Password validation (required)
  if (!data.password) {
    errors.push({
      field: "password",
      message: "Password is required"
    });
  } else if (data.password.length < 6) {
    errors.push({
      field: "password",
      message: "Password must be at least 6 characters"
    });
  }

  return errors;
};

/**
 * Validate send OTP request
 * @param {object} data - Request body data
 * @returns {Array} Array of validation errors
 */
const validateSendOTP = async (data) => {
  const errors = [];

  if (!data.email) {
    errors.push({
      field: "email",
      message: "Email is required"
    });
  } else if (!emailRegex.test(data.email)) {
    errors.push({
      field: "email",
      message: "Invalid email format"
    });
  }

  // Type validation (optional, must be 'registration' or 'login')
  if (data.type && !["registration", "login"].includes(data.type)) {
    errors.push({
      field: "type",
      message: "Type must be 'registration' or 'login'"
    });
  }

  return errors;
};

/**
 * Validate Google login data
 * @param {object} data - Request body data
 * @returns {Array} Array of validation errors
 */
const validateGoogleLogin = async (data) => {
  const errors = [];

  // Either googleToken or email must be provided
  if (!data.googleToken && !data.email) {
    errors.push({
      field: "googleToken",
      message: "Either googleToken or email is required"
    });
  }

  // If email is provided, validate format
  if (data.email && !emailRegex.test(data.email)) {
    errors.push({
      field: "email",
      message: "Invalid email format"
    });
  }

  // If googleToken is provided, it must be a non-empty string
  if (data.googleToken && typeof data.googleToken !== "string") {
    errors.push({
      field: "googleToken",
      message: "Invalid Google token"
    });
  }

  return errors;
};

/**
 * Validate OTP send/verify request (deprecated, use validateSendOTP or validateOTPLogin)
 * @param {object} data - Request body data
 * @returns {Array} Array of validation errors
 */
const validateOTP = async (data) => {
  const errors = [];

  if (!data.email) {
    errors.push({
      field: "email",
      message: "Email is required"
    });
  } else if (!emailRegex.test(data.email)) {
    errors.push({
      field: "email",
      message: "Invalid email format"
    });
  }

  if (!data.otp) {
    errors.push({
      field: "otp",
      message: "OTP is required"
    });
  } else if (!/^\d{6}$/.test(data.otp.toString())) {
    errors.push({
      field: "otp",
      message: "OTP must be 6 digits"
    });
  }

  return errors;
};

module.exports = {
  validateRegister,
  validateProviderRegister,
  validateLogin,
  validateOTPLogin,
  validateOTPRegistration,
  validateSendOTP,
  validateGoogleLogin,
  // Deprecated validators for backward compatibility
  validateOTP
};
