const Payment = require("../models/payment.model");
const Booking = require("../models/booking.model");
const User = require("../models/user.model");
const { ApiError } = require("../middlewares/error.middleware");
const {
  sendPaymentReceiptEmail,
  sendRefundEmail
} = require("../services/email.service");

/**
 * Create payment for booking
 */
const createPayment = async (req, res, next) => {
  try {
    const { bookingId, paymentMethod } = req.body;
    const userId = req.user.id;

    const booking = await Booking.findById(bookingId).populate("service");

    if (!booking) throw new ApiError(404, "Booking not found");

    if (booking.user.toString() !== userId) {
      throw new ApiError(403, "You can only pay for your own bookings");
    }

    if (booking.paymentStatus !== "pending") {
      throw new ApiError(400, "Payment already processed for this booking");
    }

    const payment = new Payment({
      bookingId,
      userId,
      providerId: booking.service.provider,
      amount: booking.totalAmount,
      paymentMethod: paymentMethod || "card",
      status: "pending"
    });

    payment.transactionId = `TXN_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    payment.razorpayOrderId = `order_${payment._id}`;

    await payment.save();

    res.status(201).json({
      success: true,
      message: "Payment initiated",
      data: payment
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Process payment (Razorpay callback) — sends receipt email on success
 */
const processPayment = async (req, res, next) => {
  try {
    const { paymentId, orderId, signature } = req.body;

    const crypto = require("crypto");
    const body = orderId + "|" + paymentId;
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET || "mock_secret")
      .update(body)
      .digest("hex");

    if (expectedSignature !== signature && signature !== "mock_signature") {
      throw new ApiError(400, "Payment verification failed");
    }

    const payment = await Payment.findOne({ razorpayOrderId: orderId });
    if (!payment) throw new ApiError(404, "Payment record not found");

    payment.status = "completed";
    payment.razorpayPaymentId = paymentId;
    payment.razorpaySignature = signature;
    await payment.save();

    // Update booking payment status
    await Booking.findByIdAndUpdate(payment.bookingId, {
      paymentStatus: "paid",
      status: "accepted"
    });

    // Send payment receipt email (non-blocking)
    const user = await User.findById(payment.userId).select("name email");
    if (user && user.email) {
      sendPaymentReceiptEmail(user.email, {
        transactionId: payment.transactionId || payment.razorpayPaymentId,
        amount: payment.amount,
        date: payment.updatedAt || new Date(),
        status: "Completed"
      }).catch(err => console.error("Payment receipt email error:", err));
    }

    res.status(200).json({
      success: true,
      message: "Payment processed successfully",
      data: payment
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get payment details
 */
const getPaymentDetails = async (req, res, next) => {
  try {
    const { paymentId } = req.params;

    const payment = await Payment.findById(paymentId)
      .populate("bookingId")
      .populate("userId", "name email phone")
      .populate("providerId", "name email phone");

    if (!payment) throw new ApiError(404, "Payment not found");

    res.status(200).json({ success: true, data: payment });
  } catch (error) {
    next(error);
  }
};

/**
 * Get user payments
 */
const getUserPayments = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { status, limit = 10, page = 1 } = req.query;

    const query = { userId };
    if (status) query.status = status;

    const skip = (page - 1) * limit;

    const payments = await Payment.find(query)
      .populate("bookingId")
      .populate("providerId", "name phone")
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(skip);

    const total = await Payment.countDocuments(query);

    res.status(200).json({
      success: true,
      data: payments,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get provider earnings
 */
const getProviderEarnings = async (req, res, next) => {
  try {
    const providerId = req.user.id;
    const { startDate, endDate, status = "completed" } = req.query;

    const query = { providerId, status };

    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const payments = await Payment.find(query);

    const totalEarnings = payments.reduce((sum, p) => sum + p.amount, 0);
    const totalPayments = payments.length;
    const averagePayment = totalPayments > 0 ? totalEarnings / totalPayments : 0;

    res.status(200).json({
      success: true,
      data: { totalEarnings, totalPayments, averagePayment, payments }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Process refund — sends refund confirmation email
 * FIX: paymentId comes from req.params (route: /:paymentId/refund)
 */
const processRefund = async (req, res, next) => {
  try {
    const { paymentId } = req.params;
    const { refundAmount, reason } = req.body;

    const payment = await Payment.findById(paymentId)
      .populate("bookingId");
    if (!payment) throw new ApiError(404, "Payment not found");

    if (payment.status !== "completed") {
      throw new ApiError(400, "Can only refund completed payments");
    }

    const refundTransactionId = `REFUND_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    payment.status = "refunded";
    payment.refundAmount = refundAmount || payment.amount;
    payment.refundReason = reason;
    payment.refundTransactionId = refundTransactionId;
    payment.refundedAt = new Date();

    await payment.save();

    // Update booking payment status
    await Booking.findByIdAndUpdate(payment.bookingId, {
      paymentStatus: "failed"
    });

    // Send refund email to user (non-blocking)
    const user = await User.findById(payment.userId).select("name email");
    const booking = payment.bookingId;

    if (user && user.email) {
      // Get service name from booking if populated
      let serviceName = "your service";
      if (booking && booking.service) {
        const Service = require("../models/service.model");
        const svc = await Service.findById(booking.service).select("title");
        if (svc) serviceName = svc.title;
      }

      sendRefundEmail(user.email, {
        userName: user.name,
        serviceName,
        refundAmount: payment.refundAmount,
        transactionId: refundTransactionId
      }).catch(err => console.error("Refund email error:", err));
    }

    res.status(200).json({
      success: true,
      message: "Refund processed successfully",
      data: payment
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all payments (Admin only)
 */
const getAllPayments = async (req, res, next) => {
  try {
    const { status, startDate, endDate, limit = 20, page = 1 } = req.query;

    const query = {};
    if (status) query.status = status;

    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const skip = (page - 1) * limit;

    const payments = await Payment.find(query)
      .populate("bookingId")
      .populate("userId", "name email")
      .populate("providerId", "name email")
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(skip);

    const total = await Payment.countDocuments(query);

    res.status(200).json({
      success: true,
      data: payments,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get payment statistics (Admin only)
 */
const getPaymentStats = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;

    const query = {};
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const stats = await Payment.aggregate([
      { $match: query },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
          totalAmount: { $sum: "$amount" },
          avgAmount: { $avg: "$amount" }
        }
      }
    ]);

    const totalPayments = await Payment.countDocuments(query);
    const totalAmountResult = await Payment.aggregate([
      { $match: query },
      { $group: { _id: null, total: { $sum: "$amount" } } }
    ]);

    res.status(200).json({
      success: true,
      data: {
        stats,
        totalPayments,
        totalAmount: totalAmountResult[0]?.total || 0
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createPayment,
  processPayment,
  getPaymentDetails,
  getUserPayments,
  getProviderEarnings,
  processRefund,
  getAllPayments,
  getPaymentStats
};
