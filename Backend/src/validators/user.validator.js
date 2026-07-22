/**
 * User Profile Request Validators
 */

/**
 * Validate profile update
 */
const validateUpdateProfile = async (data) => {
  const errors = [];

  if (data.name !== undefined) {
    if (!data.name || data.name.trim().length < 2) {
      errors.push({ field: "name", message: "Name must be at least 2 characters" });
    }
  }

  if (data.phone !== undefined && data.phone) {
    const phoneRegex = /^[0-9+\-\s()]{10,15}$/;
    if (!phoneRegex.test(data.phone)) {
      errors.push({ field: "phone", message: "Invalid phone number format" });
    }
  }

  if (data.address !== undefined) {
    if (data.address.pincode && !/^\d{4,10}$/.test(data.address.pincode)) {
      errors.push({ field: "address.pincode", message: "Invalid pincode" });
    }
  }

  return errors;
};

/**
 * Validate change password
 */
const validateChangePassword = async (data) => {
  const errors = [];

  if (!data.currentPassword) {
    errors.push({ field: "currentPassword", message: "Current password is required" });
  }

  if (!data.newPassword) {
    errors.push({ field: "newPassword", message: "New password is required" });
  } else if (data.newPassword.length < 6) {
    errors.push({ field: "newPassword", message: "New password must be at least 6 characters" });
  }

  if (data.currentPassword && data.newPassword && data.currentPassword === data.newPassword) {
    errors.push({ field: "newPassword", message: "New password must be different from current password" });
  }

  return errors;
};

/**
 * Validate forgot password
 */
const validateForgotPassword = async (data) => {
  const errors = [];
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!data.email) {
    errors.push({ field: "email", message: "Email is required" });
  } else if (!emailRegex.test(data.email)) {
    errors.push({ field: "email", message: "Invalid email format" });
  }

  return errors;
};

/**
 * Validate reset password
 */
const validateResetPassword = async (data) => {
  const errors = [];

  if (!data.token) {
    errors.push({ field: "token", message: "Reset token is required" });
  }

  if (!data.newPassword) {
    errors.push({ field: "newPassword", message: "New password is required" });
  } else if (data.newPassword.length < 6) {
    errors.push({ field: "newPassword", message: "Password must be at least 6 characters" });
  }

  return errors;
};

module.exports = {
  validateUpdateProfile,
  validateChangePassword,
  validateForgotPassword,
  validateResetPassword
};
