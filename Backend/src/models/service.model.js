const mongoose = require("mongoose");

const serviceSchema = new mongoose.Schema(
  {
    title: {
      type:     String,
      required: true,
      trim:     true,
      index:    true
    },

    description: {
      type:     String,
      required: true
    },

    category: {
      type:  String,
      required: true,
      index: true
    },

    subcategory: { type: String, index: true },

    tags: [{ type: String, lowercase: true, trim: true }],

    price: {
      type:     Number,
      required: true,
      index:    true
    },

    // Duration in minutes
    duration: { type: Number },

    provider: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      "User",
      required: true,
      index:    true
    },

    images: [String],

    rating: {
      type:    Number,
      default: 0,
      min:     0,
      max:     5,
      index:   true
    },

    totalReviews: {
      type:    Number,
      default: 0
    },

    isActive:   { type: Boolean, default: true,  index: true },
    isFeatured: { type: Boolean, default: false, index: true },
    isPopular:  { type: Boolean, default: false, index: true },

    // Geolocation for nearby search
    location: {
      type:        { type: String, enum: ["Point"], default: "Point" },
      coordinates: { type: [Number], default: [0, 0] }  // [lng, lat]
    },

    // How many times this service has been booked (for trending)
    totalBookings: { type: Number, default: 0, index: true }
  },
  { timestamps: true }
);

// ─── Indexes ──────────────────────────────────────────────────────────────────
serviceSchema.index({ location: "2dsphere" });
serviceSchema.index({ category: 1, isActive: 1, rating: -1 });
serviceSchema.index({ category: 1, isActive: 1, price:  1  });
serviceSchema.index({ isFeatured: 1, isActive: 1 });
serviceSchema.index({ isPopular:  1, isActive: 1 });
serviceSchema.index({ totalBookings: -1, isActive: 1 });
serviceSchema.index({ createdAt: -1 });

// Full-text search on title + description + tags
serviceSchema.index(
  { title: "text", description: "text", tags: "text" },
  { weights: { title: 10, tags: 5, description: 1 } }
);

module.exports = mongoose.model("Service", serviceSchema);