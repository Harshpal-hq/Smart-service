const express = require("express");
const router  = express.Router();

const authMiddleware = require("../middlewares/auth.middleware");
const authcontroller = require("../controllers/auth.controller");
const { authLimiter, otpLimiter } = require("../middlewares/rateLimiter.middleware");
const { validate } = require("../middlewares/validation.middleware");
const {
  validateForgotPassword,
  validateResetPassword,
  validateChangePassword
} = require("../validators/user.validator");

// ── Registration ──────────────────────────────────────────────────────────────
router.post("/register", authLimiter, authcontroller.registeruser);
router.post("/register-with-otp",          authLimiter, authcontroller.registerWithOTP);
router.post("/register-provider",          authLimiter, authcontroller.registerProvider);
router.post("/register-provider-with-otp", authLimiter, authcontroller.registerProviderWithOTP);

// ── Login ─────────────────────────────────────────────────────────────────────
router.post("/login",             authLimiter, authcontroller.loginuser);
router.post("/login-with-otp",    authLimiter, authcontroller.loginWithOTP);
router.post("/login-with-google", authLimiter, authcontroller.loginWithGoogle);

// ── OTP ───────────────────────────────────────────────────────────────────────
router.post("/send-otp",  otpLimiter, authcontroller.sendOTP);

// ── Token Refresh (public — uses refresh token cookie) ────────────────────────
router.post("/refresh-token", authcontroller.refreshToken);

// ── Password Recovery (public) ────────────────────────────────────────────────
router.post("/forgot-password",
  authLimiter,
  validate(validateForgotPassword),
  authcontroller.forgotPassword
);

router.post("/reset-password",
  authLimiter,
  validate(validateResetPassword),
  authcontroller.resetPassword
);

// ── Protected Routes ──────────────────────────────────────────────────────────
router.get("/me",           authMiddleware, authcontroller.getCurrentUser);
router.get("/current-user", authMiddleware, authcontroller.getCurrentUser);  // alias

router.post("/logout",          authMiddleware, authcontroller.logoutUser);

router.put("/change-password",
  authMiddleware,
  validate(validateChangePassword),
  authcontroller.changePassword
);

// ── Deprecated (backward compat) ──────────────────────────────────────────────
router.post("/verify-otp", authcontroller.verifyOTPAndLogin);

module.exports = router;
