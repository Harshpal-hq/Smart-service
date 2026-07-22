const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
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

    // Link to the completed booking this review is for
    booking: {
      type:  mongoose.Schema.Types.ObjectId,
      ref:   "Booking",
      index: true
    },

    rating: {
      type:     Number,
      min:      1,
      max:      5,
      required: true,
      index:    true
    },

    comment: { type: String, maxlength: 1000 },

    // Provider can reply once
    providerReply: {
      text:      { type: String, maxlength: 500 },
      repliedAt: { type: Date }
    },

    // Spam detection placeholder
    isSpam:      { type: Boolean, default: false, index: true },
    spamScore:   { type: Number,  default: 0 },

    // Admin can hide a review
    isHidden:    { type: Boolean, default: false, index: true }
  },
  { timestamps: true }
);

// ─── Indexes ──────────────────────────────────────────────────────────────────
// Prevent duplicate reviews: one user per service
reviewSchema.index({ user: 1, service: 1 }, { unique: true });
reviewSchema.index({ service: 1, rating: -1 });
reviewSchema.index({ service: 1, createdAt: -1 });
reviewSchema.index({ isSpam: 1, isHidden: 1 });

module.exports = mongoose.model("Review", reviewSchema);