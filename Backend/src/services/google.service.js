const { OAuth2Client } = require("google-auth-library");

// Initialize Google OAuth2 Client
// Note: GOOGLE_CLIENT_ID should be set in environment variables
const googleClientId = process.env.GOOGLE_CLIENT_ID;

// Function to verify Google OAuth token
async function verifyGoogleToken(token) {
  try {
    if (!googleClientId) {
      throw new Error("GOOGLE_CLIENT_ID is not configured");
    }

    const client = new OAuth2Client(googleClientId);

    // Verify the token
    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: googleClientId
    });

    // Extract payload from the ticket
    const payload = ticket.getPayload();

    // Return user data from Google token
    return {
      success: true,
      user: {
        googleId: payload.sub,
        email: payload.email,
        name: payload.name,
        picture: payload.picture,
        emailVerified: payload.email_verified
      }
    };
  } catch (error) {
    console.error("Google token verification error:", error);
    return {
      success: false,
      message: "Invalid or expired Google token",
      error: error.message
    };
  }
}

// Function to verify Google access token (alternative method)
async function verifyGoogleAccessToken(accessToken) {
  try {
    if (!accessToken) {
      throw new Error("Access token is required");
    }

    const client = new OAuth2Client(googleClientId);

    // Get token info from Google
    const response = await client.getTokenInfo(accessToken);

    return {
      success: true,
      user: response
    };
  } catch (error) {
    console.error("Google access token verification error:", error);
    return {
      success: false,
      message: "Invalid or expired access token",
      error: error.message
    };
  }
}

/**
 * Validate Google email (for manual Google email entry with OTP)
 * Checks if email belongs to Google domain (optional)
 */
function validateGoogleEmail(email) {
  // Google emails can be any email, not just @gmail.com
  // This is just a helper function to validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

module.exports = {
  verifyGoogleToken,
  verifyGoogleAccessToken,
  validateGoogleEmail
};
