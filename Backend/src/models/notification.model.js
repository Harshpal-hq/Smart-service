const mongoose = require("mongoose");

/**
 * Notification Model
 *
 * Why: The notification.service.js only emits socket events.
 * If a user is offline, they never see any notifications.
 * This model persists notifications so users can fetch them
 * when they come back online (like Urban Company's bell icon).
 *
 * Used by: notification.controller.js, notification.service.js
 */
const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      "User",
      required: true,
      index:    true
    },

    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref:  "User"
    },

    type: {
      type:  String,
      enum:  [
        "booking_new",
        "booking_accepted",
        "booking_rejected",
        "booking_cancelled",
        "booking_started",
        "booking_completed",
        "payment_success",
        "payment_failed",
        "refund_processed",
        "kyc_approved",
        "kyc_rejected",
        "review_received",
        "provider_reply",
        "system"
      ],
      required: true,
      index:    true
    },

    title:   { type: String, required: true },
    message: { type: String, required: true },

    // Deep-link / action URL for the frontend
    actionUrl: { type: String },

    // Reference to the related document
    refModel: {
      type: String,
      enum: ["Booking", "Payment", "Review", "Service", "User"]
    },
    refId: {
      type: mongoose.Schema.Types.ObjectId
    },

    isRead:   { type: Boolean, default: false, index: true },
    readAt:   { type: Date },

    // Allow soft-delete so users can clear notifications
    isDeleted: { type: Boolean, default: false, index: true }
  },
  { timestamps: true }
);

// ─── Indexes ──────────────────────────────────────────────────────────────────
notificationSchema.index({ recipient: 1, isRead: 1, isDeleted: 1 });
notificationSchema.index({ recipient: 1, createdAt: -1 });
notificationSchema.index({ recipient: 1, type: 1 });

// Auto-delete notifications older than 90 days
notificationSchema.index({ createdAt: 1 }, { expireAfterSeconds: 90 * 24 * 60 * 60 });

module.exports = mongoose.model("Notification", notificationSchema);
