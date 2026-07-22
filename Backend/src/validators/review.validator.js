/**
 * Review Request Validators
 */

/**
 * Validate review creation
 */
const validateReview = async (data) => {
  const errors = [];

  if (!data.serviceId) {
    errors.push({ field: "serviceId", message: "serviceId is required" });
  }

  if (!data.rating) {
    errors.push({ field: "rating", message: "rating is required" });
  } else {
    const r = Number(data.rating);
    if (isNaN(r) || r < 1 || r > 5) {
      errors.push({ field: "rating", message: "rating must be a number between 1 and 5" });
    }
  }

  if (data.comment && data.comment.length > 1000) {
    errors.push({ field: "comment", message: "comment must be under 1000 characters" });
  }

  return errors;
};

/**
 * Validate provider reply
 */
const validateProviderReply = async (data) => {
  const errors = [];

  if (!data.text || data.text.trim() === "") {
    errors.push({ field: "text", message: "Reply text is required" });
  } else if (data.text.length > 500) {
    errors.push({ field: "text", message: "Reply must be under 500 characters" });
  }

  return errors;
};

module.exports = { validateReview, validateProviderReply };
