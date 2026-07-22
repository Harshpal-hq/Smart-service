const { emitToUser, emitToRole } = require("../config/socket");
const Notification = require("../models/notification.model");

/**
 * Notification Service
 *
 * Every notification is:
 *  1. Persisted to MongoDB (so offline users see it when they come back)
 *  2. Emitted via Socket.io (for real-time delivery when online)
 *
 * Used by: booking.controller, payment.controller, admin.controller
 */

/**
 * Create and deliver a notification
 * @param {Object} opts
 * @param {string} opts.recipientId  - User ObjectId as string
 * @param {string} opts.type         - One of EVENTS types (see consents/roles.js)
 * @param {string} opts.title
 * @param {string} opts.message
 * @param {string} [opts.actionUrl]
 * @param {string} [opts.refModel]   - "Booking" | "Payment" | etc.
 * @param {*}      [opts.refId]      - ObjectId of the referenced document
 * @param {string} [opts.senderId]   - Who triggered this (optional)
 */
const notify = async (opts) => {
  const { recipientId, type, title, message, actionUrl, refModel, refId, senderId } = opts;

  try {
    // 1. Persist to DB
    const notification = await Notification.create({
      recipient: recipientId,
      sender:    senderId  || undefined,
      type,
      title,
      message,
      actionUrl: actionUrl || undefined,
      refModel:  refModel  || undefined,
      refId:     refId     || undefined
    });

    // 2. Emit to socket (best-effort — if user is offline, they'll read from DB)
    try {
      emitToUser(recipientId, "receive-notification", {
        id:        notification._id,
        type,
        title,
        message,
        actionUrl: actionUrl || null,
        refModel:  refModel  || null,
        refId:     refId     || null,
        isRead:    false,
        createdAt: notification.createdAt
      });
    } catch (_) { /* socket offline — DB serves as fallback */ }

    return notification;
  } catch (error) {
    console.error("Notification error:", error);
    // Non-fatal: notification failure should not break the main flow
    return null;
  }
};

/**
 * Send notification to all users with a specific role (socket only, no DB)
 */
const notifyRole = (role, type, title, message) => {
  try {
    emitToRole(role, "receive-notification", {
      type,
      title,
      message,
      timestamp: new Date()
    });
  } catch (error) {
    console.error("Role notification error:", error);
  }
};

// ── Convenience wrappers ──────────────────────────────────────────────────────

const notifyNewBooking = (providerId, bookingData) =>
  notify({
    recipientId: providerId,
    type:        "booking_new",
    title:       "New Booking Request",
    message:     `${bookingData.userName || "A customer"} has requested ${bookingData.serviceName}.`,
    actionUrl:   `/provider/bookings/${bookingData.bookingId}`,
    refModel:    "Booking",
    refId:       bookingData.bookingId
  });

const notifyBookingAccepted = (userId, bookingData) =>
  notify({
    recipientId: userId,
    type:        "booking_accepted",
    title:       "Booking Accepted!",
    message:     `Your booking for ${bookingData.serviceName} has been accepted.`,
    actionUrl:   `/bookings/${bookingData.bookingId}`,
    refModel:    "Booking",
    refId:       bookingData.bookingId
  });

const notifyBookingRejected = (userId, bookingData) =>
  notify({
    recipientId: userId,
    type:        "booking_rejected",
    title:       "Booking Rejected",
    message:     `Your booking for ${bookingData.serviceName} was not accepted.`,
    actionUrl:   `/bookings/${bookingData.bookingId}`,
    refModel:    "Booking",
    refId:       bookingData.bookingId
  });

const notifyBookingCompleted = (userId, bookingData) =>
  notify({
    recipientId: userId,
    type:        "booking_completed",
    title:       "Service Completed!",
    message:     `Your ${bookingData.serviceName} service has been completed. Please rate your experience.`,
    actionUrl:   `/bookings/${bookingData.bookingId}/review`,
    refModel:    "Booking",
    refId:       bookingData.bookingId
  });

const notifyBookingCancelled = (recipientId, bookingData) =>
  notify({
    recipientId,
    type:        "booking_cancelled",
    title:       "Booking Cancelled",
    message:     `The booking for ${bookingData.serviceName} has been cancelled.`,
    actionUrl:   `/bookings/${bookingData.bookingId}`,
    refModel:    "Booking",
    refId:       bookingData.bookingId
  });

const notifyPaymentSuccess = (userId, paymentData) =>
  notify({
    recipientId: userId,
    type:        "payment_success",
    title:       "Payment Successful",
    message:     `Payment of ₹${paymentData.amount} received for ${paymentData.serviceName}.`,
    actionUrl:   `/payments/${paymentData.paymentId}`,
    refModel:    "Payment",
    refId:       paymentData.paymentId
  });

const notifyRefundProcessed = (userId, paymentData) =>
  notify({
    recipientId: userId,
    type:        "refund_processed",
    title:       "Refund Processed",
    message:     `₹${paymentData.refundAmount} has been refunded for your booking.`,
    actionUrl:   `/payments/${paymentData.paymentId}`,
    refModel:    "Payment",
    refId:       paymentData.paymentId
  });

const notifyKycApproved = (providerId) =>
  notify({
    recipientId: providerId,
    type:        "kyc_approved",
    title:       "KYC Verified!",
    message:     "Congratulations! Your KYC has been approved. You can now receive bookings.",
    actionUrl:   "/provider/dashboard"
  });

const notifyKycRejected = (providerId, reason) =>
  notify({
    recipientId: providerId,
    type:        "kyc_rejected",
    title:       "KYC Rejected",
    message:     reason || "Your KYC was rejected. Please re-submit with valid documents.",
    actionUrl:   "/provider/kyc"
  });

// ── Legacy aliases (backward compat with existing controller usage) ────────────

const sendNotificationToUser  = (userId, data) =>
  notify({ recipientId: userId, type: "system", title: data.title, message: data.message, actionUrl: data.actionUrl });

const sendNotificationToRole  = notifyRole;
const sendBookingNotification = (providerId, bookingData) => notifyNewBooking(providerId, bookingData);
const sendStatusUpdateNotification = (userId, updateData) =>
  notify({ recipientId: userId, type: "booking_accepted", title: updateData.type, message: updateData.message });

module.exports = {
  notify,
  notifyRole,
  notifyNewBooking,
  notifyBookingAccepted,
  notifyBookingRejected,
  notifyBookingCompleted,
  notifyBookingCancelled,
  notifyPaymentSuccess,
  notifyRefundProcessed,
  notifyKycApproved,
  notifyKycRejected,
  // Legacy aliases
  sendNotificationToUser,
  sendNotificationToRole,
  sendBookingNotification,
  sendStatusUpdateNotification
};
