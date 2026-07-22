const Razorpay = require("razorpay");

// Initialize Razorpay
const razorpayInstance = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

/**
 * Create Razorpay order
 */
const createOrder = async (amount, orderId, description) => {
  try {
    const order = await razorpayInstance.orders.create({
      amount: Math.round(amount * 100), // Razorpay expects amount in paise
      currency: "INR",
      receipt: orderId,
      description: description,
      notes: {
        orderId: orderId
      }
    });

    return {
      success: true,
      data: order
    };
  } catch (error) {
    console.error("Error creating Razorpay order:", error);
    throw error;
  }
};

/**
 * Verify payment signature
 */
const verifyPaymentSignature = (orderId, paymentId, signature) => {
  try {
    const crypto = require("crypto");
    const hmac = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET);
    
    hmac.update(orderId + "|" + paymentId);
    const generated_signature = hmac.digest("hex");

    if (generated_signature === signature) {
      return {
        success: true,
        message: "Payment verified"
      };
    } else {
      return {
        success: false,
        message: "Payment verification failed"
      };
    }
  } catch (error) {
    console.error("Error verifying signature:", error);
    throw error;
  }
};

/**
 * Fetch payment details
 */
const fetchPaymentDetails = async (paymentId) => {
  try {
    const payment = await razorpayInstance.payments.fetch(paymentId);
    return {
      success: true,
      data: payment
    };
  } catch (error) {
    console.error("Error fetching payment:", error);
    throw error;
  }
};

/**
 * Create refund
 */
const createRefund = async (paymentId, amount) => {
  try {
    const refund = await razorpayInstance.payments.refund(paymentId, {
      amount: Math.round(amount * 100)
    });

    return {
      success: true,
      data: refund
    };
  } catch (error) {
    console.error("Error creating refund:", error);
    throw error;
  }
};

module.exports = {
  createOrder,
  verifyPaymentSignature,
  fetchPaymentDetails,
  createRefund,
  razorpayInstance
};
