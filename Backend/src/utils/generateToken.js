const jwt  = require("jsonwebtoken");
const { client } = require("../config/redis");

const ACCESS_TOKEN_EXPIRY  = "15m";   // short-lived
const REFRESH_TOKEN_EXPIRY = "7d";
const COOKIE_MAX_AGE       = 7 * 24 * 60 * 60 * 1000; // 7 days in ms

/**
 * Generate access token (short-lived, 15 minutes)
 */
function generateAccessToken(user) {
    return jwt.sign(
        { id: user._id, role: user.role, tokenVersion: user.tokenVersion },
        process.env.JWT_SECRET,
        { expiresIn: ACCESS_TOKEN_EXPIRY }
    );
}

/**
 * Generate refresh token (long-lived, 7 days)
 * Stored in Redis: refresh:{userId} = refreshToken
 */
function generateRefreshToken(user) {
    return jwt.sign(
        { id: user._id, tokenVersion: user.tokenVersion },
        process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET + "_refresh",
        { expiresIn: REFRESH_TOKEN_EXPIRY }
    );
}

/**
 * Store refresh token in Redis (TTL = 7 days)
 */
async function storeRefreshToken(userId, refreshToken) {
    const ttl = 7 * 24 * 60 * 60; // seconds
    await client.set(`refresh:${userId}`, refreshToken, { EX: ttl });
}

/**
 * Verify refresh token from Redis
 */
async function verifyRefreshToken(userId, token) {
    const stored = await client.get(`refresh:${userId}`);
    return stored === token;
}

/**
 * Invalidate refresh token from Redis (on logout / tokenVersion bump)
 */
async function invalidateRefreshToken(userId) {
    await client.del(`refresh:${userId}`);
}

/**
 * createAuthResponse — sets cookies and returns the standard auth JSON.
 * Issues both access + refresh tokens.
 * Backward compatible: same function signature, still used by auth.controller.js
 */
async function createAuthResponse(user, res, statusCode = 200) {
    const accessToken  = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    // Store refresh token in Redis
    await storeRefreshToken(user._id.toString(), refreshToken);

    // Access token cookie — 15 min
    res.cookie("token", accessToken, {
        httpOnly: true,
        secure:   process.env.NODE_ENV === "production",
        sameSite: "none",
        maxAge:   15 * 60 * 1000
    });

    // Refresh token cookie — 7 days
    res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure:   process.env.NODE_ENV === "production",
        sameSite: "none",
        maxAge:   COOKIE_MAX_AGE,
        path:     "/api/auth/refresh-token"
    });

    return res.status(statusCode).json({
        success: true,
        token: accessToken,
        user: {
            id:    user._id,
            name:  user.name,
            email: user.email,
            role:  user.role
        }
    });
}

module.exports = {
    createAuthResponse,
    generateAccessToken,
    generateRefreshToken,
    storeRefreshToken,
    verifyRefreshToken,
    invalidateRefreshToken
};