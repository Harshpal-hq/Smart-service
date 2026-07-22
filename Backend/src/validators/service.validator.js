/**
 * Service Request Validators
 */

/**
 * Validate service creation
 * @param {object} data - Request body data
 * @returns {Array} Array of validation errors
 */
const validateServiceCreation = async (data) => {
  const errors = [];

  // Title validation
  if (!data.title || data.title.trim() === "") {
    errors.push({
      field: "title",
      message: "Service title is required"
    });
  } else if (data.title.length < 3) {
    errors.push({
      field: "title",
      message: "Title must be at least 3 characters"
    });
  }

  // Description validation
  if (!data.description || data.description.trim() === "") {
    errors.push({
      field: "description",
      message: "Description is required"
    });
  } else if (data.description.length < 10) {
    errors.push({
      field: "description",
      message: "Description must be at least 10 characters"
    });
  }

  // Category validation
  const validCategories = ["cleaning", "plumbing", "electrical", "carpentry", "painting", "pest-control"];
  if (!data.category || !validCategories.includes(data.category)) {
    errors.push({
      field: "category",
      message: `Category must be one of: ${validCategories.join(", ")}`
    });
  }

  // Price validation
  if (!data.price || isNaN(data.price) || data.price <= 0) {
    errors.push({
      field: "price",
      message: "Price must be a valid positive number"
    });
  }

  return errors;
};

/**
 * Validate service update
 * @param {object} data - Request body data
 * @returns {Array} Array of validation errors
 */
const validateServiceUpdate = async (data) => {
  const errors = [];

  if (data.title && data.title.length < 3) {
    errors.push({
      field: "title",
      message: "Title must be at least 3 characters"
    });
  }

  if (data.description && data.description.length < 10) {
    errors.push({
      field: "description",
      message: "Description must be at least 10 characters"
    });
  }

  if (data.price && (isNaN(data.price) || data.price <= 0)) {
    errors.push({
      field: "price",
      message: "Price must be a valid positive number"
    });
  }

  return errors;
};

module.exports = {
  validateServiceCreation,
  validateServiceUpdate
};
