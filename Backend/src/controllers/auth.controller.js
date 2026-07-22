const crypto = require("crypto");
const usermodel = require("../models/user.model");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const {
    createAuthResponse,
    generateAccessToken,
    verifyRefreshToken,
    invalidateRefreshToken
} = require("../utils/generateToken");

const generateOTP = require("../utils/otp");
const { storeOTP, verifyOTP, canResendOTP } = require("../services/otp.service");
const { sendEmailOTP, sendPasswordResetEmail } = require("../services/email.service");
const getNameFromEmail = require("../utils/getname");

/**
 * Register user with name and password
 */
async function registeruser(req, res) {
    try {
        const { name, password, email } = req.body;

        if (!name || !password) {
            return res.status(400).json({
                success: false,
                message: "name and password are required"
            });
        }

        if (email) {
            const existinguser = await usermodel.findOne({ email });
            if (existinguser) {
                return res.status(409).json({
                    success: false,
                    message: "user already exists with this email"
                });
            }
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await usermodel.create({
            name,
            password: hashedPassword,
            email: email || null,
            role: "user",
            authMethod: "password",
            isVerified: email ? true : false
        });

        return createAuthResponse(user, res);
    } catch (err) {
        console.error("Registration error:", err);
        res.status(500).json({
            success: false,
            message: "registration failed"
        });
    }
}

/**
 * Register provider with name and password
 */
async function registerProvider(req, res) {
    try {
        const { name, password, email, phone } = req.body;

        if (!name || !password) {
            return res.status(400).json({
                success: false,
                message: "name and password are required"
            });
        }

        if (email) {
            const existinguser = await usermodel.findOne({ email });
            if (existinguser) {
                return res.status(409).json({
                    success: false,
                    message: "provider already exists with this email"
                });
            }
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const provider = await usermodel.create({
            name,
            password: hashedPassword,
            email: email || null,
            phone: phone || null,
            role: "provider",
            authMethod: "password",
            isVerified: email ? true : false,
            isKycVerified: false
        });

        return createAuthResponse(provider, res);
    } catch (err) {
        console.error("Provider registration error:", err);
        res.status(500).json({
            success: false,
            message: "provider registration failed"
        });
    }
}

/**
 * Login user with email and password
 */
async function loginuser(req, res) {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "email and password are required"
            });
        }

        const user = await usermodel.findOne({ email }).select("+password");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "invalid credentials"
            });
        }

        if (!user.password) {
            return res.status(401).json({
                success: false,
                message: "invalid credentials"
            });
        }

        const ismatch = await bcrypt.compare(password, user.password);

        if (!ismatch) {
            return res.status(401).json({
                success: false,
                message: "invalid credentials"
            });
        }

        return createAuthResponse(user, res);
    } catch (err) {
        console.error("Login error:", err);
        res.status(500).json({
            success: false,
            message: "internal server error"
        });
    }
}

/**
 * Send OTP to email for registration or login
 */
async function sendOTP(req, res) {
    try {
        const { email, type = "registration" } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: "email is required"
            });
        }

        const canResend = await canResendOTP(email);
        if (!canResend.canResend) {
            return res.status(429).json({
                success: false,
                message: canResend.message,
                retryAfter: canResend.ttl
            });
        }

        if (type === "registration") {
            const existingUser = await usermodel.findOne({ email });
            if (existingUser && existingUser.isVerified) {
                return res.status(409).json({
                    success: false,
                    message: "user already registered with this email"
                });
            }
        }

        const otp = generateOTP();
        await storeOTP(`otp:${email}`, otp);
        await sendEmailOTP(email, otp);

        res.status(200).json({
            success: true,
            message: "OTP sent successfully"
        });
    } catch (err) {
        console.error("Send OTP error:", err);
        res.status(500).json({
            success: false,
            message: "failed to send otp"
        });
    }
}

/**
 * Register user with OTP verification
 */
async function registerWithOTP(req, res) {
    try {
        const { email, otp, name, password } = req.body;

        if (!email || !otp || !name || !password) {
            return res.status(400).json({
                success: false,
                message: "email, otp, name, and password are required"
            });
        }

        const isValid = await verifyOTP(`otp:${email}`, otp);
        if (!isValid) {
            return res.status(400).json({
                success: false,
                message: "invalid or expired otp"
            });
        }

        const existingUser = await usermodel.findOne({ email });
        if (existingUser && existingUser.isVerified) {
            return res.status(409).json({
                success: false,
                message: "user already registered with this email"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        let user;
        if (existingUser) {
            user = await usermodel.findByIdAndUpdate(
                existingUser._id,
                { name, password: hashedPassword, isVerified: true, authMethod: "otp" },
                { new: true }
            );
        } else {
            user = await usermodel.create({
                name,
                email,
                password: hashedPassword,
                role: "user",
                authMethod: "otp",
                isVerified: true
            });
        }

        return createAuthResponse(user, res);
    } catch (err) {
        console.error("Register with OTP error:", err);
        res.status(500).json({
            success: false,
            message: "registration failed"
        });
    }
}

/**
 * Register provider with OTP verification
 */
async function registerProviderWithOTP(req, res) {
    try {
        const { email, otp, name, password, phone } = req.body;

        if (!email || !otp || !name || !password) {
            return res.status(400).json({
                success: false,
                message: "email, otp, name, and password are required"
            });
        }

        const isValid = await verifyOTP(`otp:${email}`, otp);
        if (!isValid) {
            return res.status(400).json({
                success: false,
                message: "invalid or expired otp"
            });
        }

        const existingUser = await usermodel.findOne({ email });
        if (existingUser && existingUser.isVerified) {
            return res.status(409).json({
                success: false,
                message: "user already registered with this email"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        let provider;
        if (existingUser) {
            provider = await usermodel.findByIdAndUpdate(
                existingUser._id,
                {
                    name,
                    password: hashedPassword,
                    phone: phone || null,
                    role: "provider",
                    isVerified: true,
                    authMethod: "otp",
                    isKycVerified: false
                },
                { new: true }
            );
        } else {
            provider = await usermodel.create({
                name,
                email,
                password: hashedPassword,
                phone: phone || null,
                role: "provider",
                authMethod: "otp",
                isVerified: true,
                isKycVerified: false
            });
        }

        return createAuthResponse(provider, res);
    } catch (err) {
        console.error("Provider register with OTP error:", err);
        res.status(500).json({
            success: false,
            message: "provider registration failed"
        });
    }
}

/**
 * Login user with OTP
 */
async function loginWithOTP(req, res) {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({
                success: false,
                message: "email and otp are required"
            });
        }

        const isValid = await verifyOTP(`otp:${email}`, otp);
        if (!isValid) {
            return res.status(400).json({
                success: false,
                message: "invalid or expired otp"
            });
        }

        let user = await usermodel.findOne({ email });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "No account found with this email. Please register first."
            });
        }

        return createAuthResponse(user, res);
    } catch (err) {
        console.error("Login with OTP error:", err);
        res.status(500).json({
            success: false,
            message: "internal server error"
        });
    }
}

/**
 * Login with Google OAuth token
 */
async function loginWithGoogle(req, res) {
    try {
        const { googleToken, email } = req.body;

        if (email && !googleToken) {
            const otp = generateOTP();
            await storeOTP(`otp:${email}`, otp);
            await sendEmailOTP(email, otp);

            return res.status(200).json({
                success: true,
                message: "OTP sent to your Google email",
                email
            });
        }

        if (googleToken) {
            if (!email) {
                return res.status(400).json({
                    success: false,
                    message: "email is required with Google token"
                });
            }

            let user = await usermodel.findOne({
                $or: [{ email }, { googleId: req.body.googleId }]
            });

            if (!user) {
                user = await usermodel.create({
                    name: req.body.name || getNameFromEmail(email),
                    email,
                    googleId: req.body.googleId,
                    role: "user",
                    authMethod: "google",
                    isVerified: true
                });
            } else if (!user.googleId) {
                user = await usermodel.findByIdAndUpdate(
                    user._id,
                    { googleId: req.body.googleId, authMethod: "google" },
                    { new: true }
                );
            }

            return createAuthResponse(user, res);
        }

        return res.status(400).json({
            success: false,
            message: "googleToken or email is required"
        });
    } catch (err) {
        console.error("Login with Google error:", err);
        res.status(500).json({
            success: false,
            message: "Google login failed"
        });
    }
}

/**
 * Get current authenticated user
 */
async function getCurrentUser(req, res) {
    try {
        const user = await usermodel.findById(req.user.id).select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "user not found"
            });
        }

        res.status(200).json({
            success: true,
            user
        });
    } catch (err) {
        console.error("Get current user error:", err);
        res.status(500).json({
            success: false,
            message: "internal server error"
        });
    }
}

/**
 * Logout user — clears both cookies and invalidates refresh token in Redis
 */
async function logoutUser(req, res) {
    try {
        await invalidateRefreshToken(req.user.id);
    } catch (_) { /* Redis error should not block logout */ }

    res.clearCookie("token");
    res.clearCookie("refreshToken", { path: "/api/auth/refresh-token" });
    res.status(200).json({
        success: true,
        message: "logged out successfully"
    });
}

/**
 * Refresh access token using refresh token cookie
 */
async function refreshToken(req, res) {
    try {
        const token = req.cookies.refreshToken;

        if (!token) {
            return res.status(401).json({ success: false, message: "Refresh token missing" });
        }

        const refreshSecret = process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET + "_refresh";
        let decoded;
        try {
            decoded = jwt.verify(token, refreshSecret);
        } catch {
            return res.status(401).json({ success: false, message: "Invalid or expired refresh token" });
        }

        const isValid = await verifyRefreshToken(decoded.id, token);
        if (!isValid) {
            return res.status(401).json({ success: false, message: "Refresh token revoked" });
        }

        const user = await usermodel.findById(decoded.id).select("role tokenVersion isBanned");
        if (!user || user.isBanned) {
            return res.status(403).json({ success: false, message: "Account not accessible" });
        }

        if (user.tokenVersion !== decoded.tokenVersion) {
            return res.status(401).json({ success: false, message: "Session expired" });
        }

        const newAccessToken = generateAccessToken(user);

        res.cookie("token", newAccessToken, {
            httpOnly: true,
            secure:   process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge:   15 * 60 * 1000
        });

        res.status(200).json({
            success: true,
            token: newAccessToken
        });
    } catch (err) {
        console.error("Refresh token error:", err);
        res.status(500).json({ success: false, message: "internal server error" });
    }
}

/**
 * Forgot password — sends a reset link via email
 */
async function forgotPassword(req, res) {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ success: false, message: "email is required" });
        }

        const user = await usermodel.findOne({ email });

        // Always return success to prevent email enumeration
        if (!user) {
            return res.status(200).json({
                success: true,
                message: "If an account exists, a reset link has been sent."
            });
        }

        const resetToken  = crypto.randomBytes(32).toString("hex");
        const hashedToken = crypto.createHash("sha256").update(resetToken).digest("hex");
        const expiry      = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

        await usermodel.findByIdAndUpdate(user._id, {
            resetPasswordToken:  hashedToken,
            resetPasswordExpiry: expiry
        });

        const resetUrl = `${process.env.FRONTEND_URL || "http://localhost:5173"}/reset-password?token=${resetToken}&email=${email}`;

        await sendPasswordResetEmail(email, resetUrl);

        res.status(200).json({
            success: true,
            message: "Password reset link sent to your email."
        });
    } catch (err) {
        console.error("Forgot password error:", err);
        res.status(500).json({ success: false, message: "internal server error" });
    }
}

/**
 * Reset password — validates token and sets new password
 */
async function resetPassword(req, res) {
    try {
        const { token, email, newPassword } = req.body;

        if (!token || !email || !newPassword) {
            return res.status(400).json({ success: false, message: "token, email, and newPassword are required" });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({ success: false, message: "Password must be at least 6 characters" });
        }

        const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

        const user = await usermodel.findOne({
            email,
            resetPasswordToken:  hashedToken,
            resetPasswordExpiry: { $gt: new Date() }
        });

        if (!user) {
            return res.status(400).json({ success: false, message: "Invalid or expired reset token" });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);

        await usermodel.findByIdAndUpdate(user._id, {
            password:            hashedPassword,
            resetPasswordToken:  undefined,
            resetPasswordExpiry: undefined,
            tokenVersion:        (user.tokenVersion || 0) + 1 // invalidate all existing sessions
        });

        res.status(200).json({ success: true, message: "Password reset successfully. Please login." });
    } catch (err) {
        console.error("Reset password error:", err);
        res.status(500).json({ success: false, message: "internal server error" });
    }
}

/**
 * Change password (authenticated) — requires current password
 */
async function changePassword(req, res) {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({ success: false, message: "currentPassword and newPassword are required" });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({ success: false, message: "New password must be at least 6 characters" });
        }

        const user = await usermodel.findById(req.user.id).select("+password");
        if (!user || !user.password) {
            return res.status(400).json({ success: false, message: "Cannot change password for this account type" });
        }

        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) {
            return res.status(401).json({ success: false, message: "Current password is incorrect" });
        }

        if (currentPassword === newPassword) {
            return res.status(400).json({ success: false, message: "New password must be different" });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);

        await usermodel.findByIdAndUpdate(user._id, {
            password:     hashedPassword,
            tokenVersion: (user.tokenVersion || 0) + 1
        });

        // Invalidate refresh token so all other devices are logged out
        await invalidateRefreshToken(user._id.toString());

        // Clear cookies on this device too
        res.clearCookie("token");
        res.clearCookie("refreshToken", { path: "/api/auth/refresh-token" });

        res.status(200).json({ success: true, message: "Password changed successfully. Please login again." });
    } catch (err) {
        console.error("Change password error:", err);
        res.status(500).json({ success: false, message: "internal server error" });
    }
}

module.exports = {
    registeruser,
    registerProvider,
    registerWithOTP,
    registerProviderWithOTP,
    loginuser,
    loginWithOTP,
    loginWithGoogle,
    getCurrentUser,
    logoutUser,
    sendOTP,
    refreshToken,
    forgotPassword,
    resetPassword,
    changePassword,
    // Deprecated: kept for backward compatibility
    verifyOTPAndLogin: loginWithOTP
};
