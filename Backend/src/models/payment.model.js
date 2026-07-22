const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    bookingId: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      "Booking",
      required: true,
      index:    true
    },

    userId: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      "User",
      required: true,
      index:    true
    },

    providerId: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      "User",
      required: true,
      index:    true
    },

    amount: {
      type:     Number,
      required: true
    },

    // Commission
    commissionRate:   { type: Number, default: 10 },    // percentage, e.g. 10
    commissionAmount: { type: Number, default: 0  },    // computed: amount * commissionRate / 100
    providerPayout:   { type: Number, default: 0  },    // amount - commissionAmount

    // Coupon / Discount
    couponCode:      { type: String,  uppercase: true },
    couponDiscount:  { type: Number,  default: 0 },     // rupee amount

    paymentMethod: {
      type:    String,
      enum:    ["card", "upi", "netbanking", "wallet", "razorpay", "stripe", "cod"],
      default: "razorpay"
    },

    status: {
      type:    String,
      enum:    ["pending", "completed", "failed", "refunded", "partially_refunded"],
      default: "pending",
      index:   true
    },

    // Razorpay fields
    transactionId:      { type: String, unique: true, sparse: true },
    razorpayOrderId:    { type: String, index: true },
    razorpayPaymentId:  { type: String },
    razorpaySignature:  { type: String },

    // Stripe fields (future)
    stripePaymentIntentId: { type: String, sparse: true },
    stripeCustomerId:      { type: String },

    // Refund
    refundAmount:        { type: Number, default: 0 },
    refundTransactionId: { type: String },
    refundReason:        { type: String },
    refundedAt:          { type: Date },

    // Invoice
    invoiceNumber: { type: String, unique: true, sparse: true },
    invoiceUrl:    { type: String },

    failureReason: { type: String },

    metadata: { type: mongoose.Schema.Types.Mixed }
  },
  { timestamps: true }
);

// ─── Indexes ──────────────────────────────────────────────────────────────────
paymentSchema.index({ userId: 1, status: 1 });
paymentSchema.index({ providerId: 1, status: 1 });
paymentSchema.index({ status: 1, createdAt: -1 });
paymentSchema.index({ createdAt: -1 });

module.exports = mongoose.model("Payment", paymentSchema);
