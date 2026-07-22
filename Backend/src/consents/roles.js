/**
 * Application-wide constants for roles and socket event names.
 *
 * Why: Role strings and event names were hardcoded as string literals
 * ("admin", "provider", "new-booking") across 12+ files.
 * One typo silently breaks auth or socket delivery.
 *
 * Usage:
 *   const { ROLES, EVENTS } = require("../consents/roles");
 *   roleMiddleware([ROLES.ADMIN, ROLES.PROVIDER])
 *   emitToUser(id, EVENTS.NEW_BOOKING, data)
 */

const ROLES = Object.freeze({
  USER:     "user",
  PROVIDER: "provider",
  ADMIN:    "admin"
});

const EVENTS = Object.freeze({
  // Booking events
  NEW_BOOKING:         "new-booking",
  BOOKING_ACCEPTED:    "booking-accepted",
  BOOKING_REJECTED:    "booking-rejected",
  BOOKING_CANCELLED:   "booking-cancelled",
  BOOKING_STARTED:     "booking-started",
  BOOKING_COMPLETED:   "booking-completed",
  BOOKING_ON_THE_WAY:  "booking-on-the-way",

  // Notification events
  RECEIVE_NOTIFICATION: "receive-notification",
  STATUS_UPDATE:        "status-update",

  // Provider events
  PROVIDER_ONLINE:      "provider-online",
  PROVIDER_OFFLINE:     "provider-offline",
  PROVIDER_LOCATION:    "provider-location",
  PROVIDER_STATUS:      "provider-status-update",

  // Payment events
  PAYMENT_SUCCESS:      "payment-success",
  PAYMENT_FAILED:       "payment-failed",
  REFUND_PROCESSED:     "refund-processed",

  // Message/Chat events
  SEND_MESSAGE:         "send-message",
  RECEIVE_MESSAGE:      "receive-message"
});

const BOOKING_STATUS = Object.freeze({
  PENDING:           "pending",
  ACCEPTED:          "accepted",
  PROVIDER_ASSIGNED: "provider-assigned",
  ON_THE_WAY:        "on-the-way",
  STARTED:           "started",
  COMPLETED:         "completed",
  CANCELLED:         "cancelled",
  REJECTED:          "rejected",
  RESCHEDULED:       "rescheduled"
});

const PAYMENT_STATUS = Object.freeze({
  PENDING:            "pending",
  COMPLETED:          "completed",
  FAILED:             "failed",
  REFUNDED:           "refunded",
  PARTIALLY_REFUNDED: "partially_refunded"
});

module.exports = { ROLES, EVENTS, BOOKING_STATUS, PAYMENT_STATUS };
