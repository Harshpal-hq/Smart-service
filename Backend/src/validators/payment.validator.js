/**
 * Payment Request Validators
 */

const VALID_PAYMENT_METHODS = ["card", "upi", "netbanking", "wallet", "razorpay", "stripe", "cod"];

/**
 * Validate payment creation
 */
const validateCreatePayment = async (data) => {
  const errors = [];

  if (!data.bookingId) {
    errors.push({ field: "bookingId", message: "bookingId is required" });
  }

  if (data.paymentMethod && !VALID_PAYMENT_METHODS.includes(data.paymentMethod)) {
    errors.push({
      field: "paymentMethod",
      message: `paymentMethod must be one of: ${VALID_PAYMENT_METHODS.join(", ")}`
    });
  }

  return errors;
};

/**
 * Validate payment process (Razorpay callback)
 */
const validateProcessPayment = async (data) => {
  const errors = [];

  if (!data.paymentId) errors.push({ field: "paymentId", message: "paymentId is required" });
  if (!data.orderId)   errors.push({ field: "orderId",   message: "orderId is required"   });
  if (!data.signature) errors.push({ field: "signature", message: "signature is required"  });

  return errors;
};

/**
 * Validate refund request
 */
const validateRefund = async (data) => {
  const errors = [];

  if (data.refundAmount !== undefined) {
    const amount = Number(data.refundAmount);
    if (isNaN(amount) || amount <= 0) {
      errors.push({ field: "refundAmount", message: "refundAmount must be a positive number" });
    }
  }

  return errors;
};

module.exports = { validateCreatePayment, validateProcessPayment, validateRefund };
