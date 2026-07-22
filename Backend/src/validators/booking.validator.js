/**
 * Booking Request Validators
 */

/**
 * Validate booking creation
 * @param {object} data - Request body data
 * @returns {Array} Array of validation errors
 */
const validateBookingCreation = async (data) => {
  const errors = [];

  // Service ID validation
  if (!data.serviceId) {
    errors.push({
      field: "serviceId",
      message: "Service ID is required"
    });
  }

  // Booking date validation
  if (!data.bookingDate) {
    errors.push({
      field: "bookingDate",
      message: "Booking date is required"
    });
  } else {
    const bookingDate = new Date(data.bookingDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (bookingDate < today) {
      errors.push({
        field: "bookingDate",
        message: "Booking date cannot be in the past"
      });
    }
  }

  // Time slot validation
  if (!data.timeSlot) {
    errors.push({
      field: "timeSlot",
      message: "Time slot is required"
    });
  }

  return errors;
};

/**
 * Validate booking update
 * @param {object} data - Request body data
 * @returns {Array} Array of validation errors
 */
const validateBookingUpdate = async (data) => {
  const errors = [];

  const validStatuses = ["pending", "accepted", "completed", "cancelled"];
  if (data.status && !validStatuses.includes(data.status)) {
    errors.push({
      field: "status",
      message: `Status must be one of: ${validStatuses.join(", ")}`
    });
  }

  return errors;
};

module.exports = {
  validateBookingCreation,
  validateBookingUpdate
};
