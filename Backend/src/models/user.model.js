const mongoose = require("mongoose");

const addressSchema = new mongoose.Schema(
  {
    label:   { type: String, trim: true }, // "Home", "Work", etc.
    street:  { type: String, trim: true },
    city:    { type: String, trim: true },
    state:   { type: String, trim: true },
    pincode: { type: String, trim: true },
    isDefault: { type: Boolean, default: false }
  },
  { _id: true }
);

const providerProfileSchema = new mongoose.Schema(
  {
    skills:       [{ type: String, trim: true }],
    experience:   { type: Number, default: 0 }, // years
    certificates: [{ type: String }],           // Cloudinary URLs
    bio:          { type: String, maxlength: 500 },
    availability: {
      type: String,
      enum: ["available", "busy", "offline"],
      default: "offline"
    },
    workingHours: {
      start: { type: String, default: "09:00" },
      end:   { type: String, default: "18:00" }
    },
    serviceArea:  { type: Number, default: 20 }, // km radius
    location: {
      type:        { type: String, enum: ["Point"], default: "Point" },
      coordinates: { type: [Number], default: [0, 0] } // [lng, lat]
    },
    isOnline:     { type: Boolean, default: false }
  },
  { _id: false }
);

const notificationSettingsSchema = new mongoose.Schema(
  {
    email:   { type: Boolean, default: true },
    sms:     { type: Boolean, default: true },
    push:    { type: Boolean, default: true },
    booking: { type: Boolean, default: true },
    payment: { type: Boolean, default: true }
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: {
      type:     String,
      required: true,
      trim:     true
    },

    email: {
      type:      String,
      unique:    true,
      sparse:    true,
      lowercase: true,
      trim:      true,
      index:     true
    },

    password: {
      type:      String,
      minlength: 6,
      select:    false
    },

    googleId: {
      type:   String,
      unique: true,
      sparse: true
    },

    authMethod: {
      type:    String,
      enum:    ["password", "otp", "google"],
      default: "password"
    },

    phone: {
      type:  String,
      trim:  true,
      index: true
    },

    role: {
      type:    String,
      enum:    ["user", "provider", "admin"],
      default: "user",
      index:   true
    },

    tokenVersion: {
      type:    Number,
      default: 0
    },

    // Password reset
    resetPasswordToken:  { type: String, select: false },
    resetPasswordExpiry: { type: Date,   select: false },

    profileImage: { type: String },

    isVerified: {
      type:    Boolean,
      default: false,
      index:   true
    },

    isBanned: {
      type:    Boolean,
      default: false,
      index:   true
    },

    bannedReason: { type: String },
    bannedAt:     { type: Date },

    isKycVerified: {
      type:    Boolean,
      default: false
    },

    kyc: {
      businessName:   String,
      gstNumber:      String,
      panNumber:      String,
      documents:      [String],
      status: {
        type:    String,
        enum:    ["pending", "verified", "rejected"],
        default: "pending"
      },
      submittedAt:    Date,
      approvedAt:     Date,
      rejectedReason: String
    },

    // Multiple addresses (User feature)
    addresses: [addressSchema],

    // Default single address (backward compat)
    address: {
      street:  String,
      city:    String,
      state:   String,
      pincode: String
    },

    // Favourite services
    favourites: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref:  "Service"
      }
    ],

    // Recently viewed services
    recentlyViewed: [
      {
        service: { type: mongoose.Schema.Types.ObjectId, ref: "Service" },
        viewedAt: { type: Date, default: Date.now }
      }
    ],

    // Notification preferences
    notificationSettings: {
      type:    notificationSettingsSchema,
      default: () => ({})
    },

    // Provider profile (only populated when role === "provider")
    providerProfile: {
      type:    providerProfileSchema,
      default: () => ({})
    }
  },
  { timestamps: true }
);

// ─── Indexes ──────────────────────────────────────────────────────────────────
userSchema.index({ role: 1, isVerified: 1 });
userSchema.index({ role: 1, isBanned: 1 });
userSchema.index({ "providerProfile.location": "2dsphere" });
userSchema.index({ createdAt: -1 });

module.exports = mongoose.model("User", userSchema);