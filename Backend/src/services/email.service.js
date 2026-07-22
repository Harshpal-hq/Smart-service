const nodemailer = require("nodemailer");

// FIX: use env var names that actually exist in .env (Email_user / EMAIL_PASS)
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: parseInt(process.env.SMTP_PORT) || 465,
  secure: true,
  auth: {
    user: process.env.Email_user,
    pass: process.env.EMAIL_PASS
  }
});

/**
 * Send OTP email
 */
const sendEmailOTP = async (email, otp) => {
  try {
    const mailOptions = {
      from: process.env.Email_user,
      to: email,
      subject: "Smart Service - Your OTP Code",
      html: `
        <h2>Email Verification</h2>
        <p>Your OTP code is: <strong>${otp}</strong></p>
        <p>This code will expire in 10 minutes.</p>
        <p>If you didn't request this, please ignore this email.</p>
      `
    };

    await transporter.sendMail(mailOptions);
    return { success: true, message: "OTP sent successfully" };
  } catch (error) {
    console.error("Error sending OTP email:", error);
    throw error;
  }
};

/**
 * Send welcome email
 */
const sendWelcomeEmail = async (email, userName) => {
  try {
    const mailOptions = {
      from: process.env.Email_user,
      to: email,
      subject: "Welcome to Smart Service!",
      html: `
        <h2>Welcome ${userName}!</h2>
        <p>Thank you for registering with Smart Service.</p>
        <p>Your account has been created successfully.</p>
        <p>You can now log in and start using our services.</p>
        <br>
        <p>Best regards,<br>Smart Service Team</p>
      `
    };

    await transporter.sendMail(mailOptions);
    return { success: true, message: "Welcome email sent" };
  } catch (error) {
    console.error("Error sending welcome email:", error);
    throw error;
  }
};

/**
 * Send booking confirmation email
 */
const sendBookingConfirmationEmail = async (email, bookingDetails) => {
  try {
    const mailOptions = {
      from: process.env.Email_user,
      to: email,
      subject: `Booking Confirmation - ${bookingDetails.serviceName}`,
      html: `
        <h2>Booking Confirmed!</h2>
        <p>Your booking has been confirmed.</p>
        <br>
        <h3>Booking Details:</h3>
        <p><strong>Service:</strong> ${bookingDetails.serviceName}</p>
        <p><strong>Date:</strong> ${bookingDetails.bookingDate}</p>
        <p><strong>Provider:</strong> ${bookingDetails.providerName}</p>
        <p><strong>Amount:</strong> ₹${bookingDetails.amount}</p>
        <br>
        <p>Thank you for choosing Smart Service!</p>
      `
    };

    await transporter.sendMail(mailOptions);
    return { success: true, message: "Booking confirmation email sent" };
  } catch (error) {
    console.error("Error sending booking email:", error);
    throw error;
  }
};

/**
 * Send payment receipt email
 */
const sendPaymentReceiptEmail = async (email, paymentDetails) => {
  try {
    const mailOptions = {
      from: process.env.Email_user,
      to: email,
      subject: "Payment Receipt - Smart Service",
      html: `
        <h2>Payment Receipt</h2>
        <p>Your payment has been processed successfully.</p>
        <br>
        <h3>Payment Details:</h3>
        <p><strong>Transaction ID:</strong> ${paymentDetails.transactionId}</p>
        <p><strong>Amount:</strong> ₹${paymentDetails.amount}</p>
        <p><strong>Date:</strong> ${new Date(paymentDetails.date).toLocaleDateString()}</p>
        <p><strong>Status:</strong> ${paymentDetails.status}</p>
        <br>
        <p>Thank you for your payment!</p>
      `
    };

    await transporter.sendMail(mailOptions);
    return { success: true, message: "Receipt email sent" };
  } catch (error) {
    console.error("Error sending receipt email:", error);
    throw error;
  }
};

/**
 * Send password reset email
 */
const sendPasswordResetEmail = async (email, resetLink) => {
  try {
    const mailOptions = {
      from: process.env.Email_user,
      to: email,
      subject: "Password Reset - Smart Service",
      html: `
        <h2>Password Reset Request</h2>
        <p>You requested to reset your password. Click the link below to reset:</p>
        <a href="${resetLink}">Reset Password</a>
        <p>This link will expire in 1 hour.</p>
        <p>If you didn't request this, please ignore this email.</p>
      `
    };

    await transporter.sendMail(mailOptions);
    return { success: true, message: "Reset email sent" };
  } catch (error) {
    console.error("Error sending reset email:", error);
    throw error;
  }
};

/**
 * Send booking status update email (accepted / completed / cancelled)
 */
const sendBookingStatusEmail = async (email, { userName, serviceName, status, bookingDate, reason }) => {
  const statusMessages = {
    accepted: {
      subject: `Booking Accepted – ${serviceName}`,
      heading: "Your Booking Has Been Accepted!",
      body: `Great news! Your booking for <strong>${serviceName}</strong> on <strong>${bookingDate}</strong> has been accepted by the service provider. They will be in touch shortly.`
    },
    completed: {
      subject: `Booking Completed – ${serviceName}`,
      heading: "Service Completed!",
      body: `Your booking for <strong>${serviceName}</strong> has been marked as completed. We hope you enjoyed the service! Feel free to leave a review.`
    },
    cancelled: {
      subject: `Booking Cancelled – ${serviceName}`,
      heading: "Booking Cancelled",
      body: `Your booking for <strong>${serviceName}</strong> on <strong>${bookingDate}</strong> has been cancelled.${reason ? ` Reason: ${reason}` : ""}`
    }
  };

  const info = statusMessages[status];
  if (!info) return;

  try {
    const mailOptions = {
      from: process.env.Email_user,
      to: email,
      subject: info.subject,
      html: `
        <h2>${info.heading}</h2>
        <p>Hi ${userName},</p>
        <p>${info.body}</p>
        <br>
        <p>Thank you for using Smart Service!</p>
      `
    };
    await transporter.sendMail(mailOptions);
    return { success: true };
  } catch (error) {
    console.error(`Error sending booking ${status} email:`, error);
    // Non-fatal: log but don't throw so the main action still succeeds
  }
};

/**
 * Send refund confirmation email
 */
const sendRefundEmail = async (email, { userName, serviceName, refundAmount, transactionId }) => {
  try {
    const mailOptions = {
      from: process.env.Email_user,
      to: email,
      subject: "Refund Processed – Smart Service",
      html: `
        <h2>Refund Processed Successfully</h2>
        <p>Hi ${userName},</p>
        <p>Your refund for the booking of <strong>${serviceName}</strong> has been processed.</p>
        <br>
        <h3>Refund Details:</h3>
        <p><strong>Refund Amount:</strong> ₹${refundAmount}</p>
        <p><strong>Reference ID:</strong> ${transactionId}</p>
        <br>
        <p>The amount will reflect in your original payment method within 5–7 business days.</p>
        <p>Thank you for using Smart Service!</p>
      `
    };
    await transporter.sendMail(mailOptions);
    return { success: true };
  } catch (error) {
    console.error("Error sending refund email:", error);
    // Non-fatal: log but don't throw
  }
};

module.exports = {
  sendEmailOTP,
  sendWelcomeEmail,
  sendBookingConfirmationEmail,
  sendBookingStatusEmail,
  sendPaymentReceiptEmail,
  sendRefundEmail,
  sendPasswordResetEmail
};