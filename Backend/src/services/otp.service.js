const { client } = require("../config/redis");
// FIX: generateOTP is a default export, not a named export
const generateOTP = require("../utils/otp");
const { sendEmailOTP } = require("./email.service");

/**
 * Store OTP in Redis with TTL
 */
const storeOTP = async (key, otp) => {
  const ttl = parseInt(process.env.OTP_EXPIRY_TIME) || 600;
  await client.set(key, otp, { EX: ttl });
};

/**
 * Verify OTP from Redis
 */
const verifyOTP = async (key, otp) => {
  const storedOTP = await client.get(key);

  if (!storedOTP) return false;
  if (storedOTP !== otp) return false;

  // Delete OTP after successful verification (one-time use)
  await client.del(key);
  return true;
};

/**
 * Generate and send OTP via email
 */
const generateAndSendOTP = async (email) => {
  try {
    const otp = generateOTP();
    const ttl = parseInt(process.env.OTP_EXPIRY_TIME) || 600;

    await client.set(`otp:${email}`, otp, { EX: ttl });
    await sendEmailOTP(email, otp);

    return {
      success: true,
      message: "OTP sent successfully",
      expiresIn: ttl
    };
  } catch (error) {
    throw error;
  }
};

/**
 * Check if OTP resend is allowed (rate limiting)
 */
const canResendOTP = async (email) => {
  try {
    const resendKey = `otp:resend:${email}`;
    const resendCount = await client.get(resendKey);
    const resendTime = parseInt(process.env.OTP_RESEND_TIME) || 30;

    if (resendCount && parseInt(resendCount) >= 3) {
      return {
        canResend: false,
        message: "Too many resend attempts. Try again later.",
        ttl: resendTime
      };
    }

    return {
      canResend: true,
      message: "You can resend OTP"
    };
  } catch (error) {
    throw error;
  }
};

module.exports = {
  storeOTP,
  verifyOTP,
  generateAndSendOTP,
  canResendOTP
};