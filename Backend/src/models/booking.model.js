const mongoose = require("mongoose");

const timelineEventSchema = new mongoose.Schema(
  {
    status:    { type: String, required: true },
    note:      { type: String },
    timestamp: { type: Date, default: Date.now },
    actor:     { type: mongoose.Schema.Types.ObjectId, ref: "User" }
  },
  { _id: true }
);

const bookingSchema = new mongoose.Schema(
  {
    // Core refs
    user: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      "User",
      required: true,
      index:    true
    },

    service: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      "Service",
      required: true,
      index:    true
    },

    // Denormalized provider ref for fast provider-side queries
    provider: {
      type:  mongoose.Schema.Types.ObjectId,
      ref:   "User",
      index: true
    },

    bookingDate: {
      type:     Date,
      required: true,
      index:    true
    },

    timeSlot:       { type: String },            // e.g. "09:00-11:00"
    rescheduledDate:{ type: Date },

    // Full booking lifecycle per API docs
    status: {
      type:    String,
      enum:    [
        "pending",
        "accepted",
        "provider-assigned",
        "on-the-way",
        "started",
        "completed",
        "cancelled",
        "rejected",
        "rescheduled"
      ],
      default: "pending",
      index:   true
    },

    paymentStatus: {
      type:    String,
      enum:    ["pending", "paid", "failed", "refunded"],
      default: "pending",
      index:   true
    },

    totalAmount: {
      type:     Number,
      required: true
    },

    // Address where service is to be delivered
    address: {
      street:  String,
      city:    String,
      state:   String,
      pincode: String
    },

    notes:              { type: String },
    cancellationReason: { type: String },
    rejectedReason:     { type: String },

    // Full audit timeline
    timeline: [timelineEventSchema],

    // Invoice details
    invoice: {
      invoiceNumber: String,
      generatedAt:   Date,
      url:           String   // Cloudinary or generated PDF URL
    }
  },
  { timestamps: true }
);

// ─── Indexes ──────────────────────────────────────────────────────────────────
bookingSchema.index({ user: 1, status: 1 });
bookingSchema.index({ provider: 1, status: 1 });
bookingSchema.index({ service: 1, status: 1 });
bookingSchema.index({ bookingDate: 1, status: 1 });
bookingSchema.index({ createdAt: -1 });

module.exports = mongoose.model("Booking", bookingSchema);