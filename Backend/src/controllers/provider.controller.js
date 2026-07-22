const User    = require("../models/user.model");
const Service = require("../models/service.model");
const Booking = require("../models/booking.model");
const { uploadMultipleToCloudinary } = require("../services/cloudinary.service");

// ─── helpers ─────────────────────────────────────────────────────────────────

function getPagination(query) {
  const page  = Math.max(1, parseInt(query.page)  || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit) || 10));
  return { page, limit, skip: (page - 1) * limit };
}

// ─── GET KYC STATUS ───────────────────────────────────────────────────────────

exports.getKycStatus = async (req, res) => {
  try {
    const provider = await User.findById(req.user.id).select(
      "name email phone role isKycVerified kyc createdAt"
    );

    if (!provider) return res.status(404).json({ message: "Provider not found" });

    res.status(200).json({
      success: true,
      data: {
        kycStatus:     provider.isKycVerified ? "verified" : (provider.kyc?.status || "not_submitted"),
        isKycVerified: provider.isKycVerified,
        kyc:           provider.kyc || null,
        providerInfo: {
          id:           provider._id,
          name:         provider.name,
          email:        provider.email,
          phone:        provider.phone,
          registeredAt: provider.createdAt
        }
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ─── SUBMIT KYC (with document upload to Cloudinary) ────────────────────────

exports.submitKyc = async (req, res) => {
  try {
    const provider = await User.findById(req.user.id);
    if (!provider) return res.status(404).json({ message: "Provider not found" });

    const { businessName, gstNumber, panNumber } = req.body;

    // Upload KYC documents to Cloudinary if provided
    let documentUrls = [];
    if (req.files && req.files.length > 0) {
      const uploads = await uploadMultipleToCloudinary(
        req.files.map(f => f.path),
        "smartservice/kyc"
      );
      documentUrls = uploads.map(u => u.url);
    }

    provider.kyc = {
      businessName,
      gstNumber,
      panNumber,
      documents:   documentUrls,
      status:      "pending",
      submittedAt: new Date()
    };
    provider.isKycVerified = false;

    await provider.save();

    res.status(201).json({
      success: true,
      message: "KYC submitted successfully",
      data: {
        kyc:           provider.kyc,
        isKycVerified: provider.isKycVerified
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ─── GET PROVIDER SERVICES — with pagination ──────────────────────────────────

exports.getProviderServices = async (req, res) => {
  try {
    const { page, limit, skip } = getPagination(req.query);

    const [services, total] = await Promise.all([
      Service.find({ provider: req.user.id })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Service.countDocuments({ provider: req.user.id })
    ]);

    res.status(200).json({
      success: true,
      data: services,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ─── GET PROVIDER BOOKINGS — with pagination ──────────────────────────────────

exports.getProviderBookings = async (req, res) => {
  try {
    const { status } = req.query;
    const { page, limit, skip } = getPagination(req.query);

    const services   = await Service.find({ provider: req.user.id });
    const serviceIds = services.map(s => s._id);

    const query = { service: { $in: serviceIds } };
    if (status) query.status = status;

    const [bookings, total] = await Promise.all([
      Booking.find(query)
        .populate("service", "title price category")
        .populate("user",    "name email phone")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Booking.countDocuments(query)
    ]);

    res.status(200).json({
      success: true,
      data: bookings,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ─── GET PROVIDER EARNINGS ────────────────────────────────────────────────────

exports.getProviderEarnings = async (req, res) => {
  try {
    const services   = await Service.find({ provider: req.user.id });
    const serviceIds = services.map(s => s._id);

    const { startDate, endDate } = req.query;
    const query = {
      service:       { $in: serviceIds },
      status:        "completed",
      paymentStatus: "paid"
    };

    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate)   query.createdAt.$lte = new Date(endDate);
    }

    const bookings = await Booking.find(query);
    const totalEarnings     = bookings.reduce((sum, b) => sum + b.totalAmount, 0);
    const completedBookings = bookings.length;

    res.status(200).json({
      success: true,
      data: {
        totalEarnings,
        totalPayments: completedBookings,
        averagePayment: completedBookings > 0 ? totalEarnings / completedBookings : 0,
        bookings
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ─── GET PROVIDER ANALYTICS ───────────────────────────────────────────────────

exports.getProviderAnalytics = async (req, res) => {
  try {
    const { period = "month" } = req.query;
    const services   = await Service.find({ provider: req.user.id });
    const serviceIds = services.map(s => s._id);

    // Date range for period filter
    const now   = new Date();
    const start = new Date();
    if      (period === "day")   start.setDate(now.getDate() - 1);
    else if (period === "week")  start.setDate(now.getDate() - 7);
    else if (period === "month") start.setMonth(now.getMonth() - 1);
    else if (period === "year")  start.setFullYear(now.getFullYear() - 1);

    const allBookings = await Booking.find({
      service:    { $in: serviceIds },
      createdAt:  { $gte: start }
    });

    const completed  = allBookings.filter(b => b.status === "completed").length;
    const pending    = allBookings.filter(b => b.status === "pending").length;
    const accepted   = allBookings.filter(b => b.status === "accepted").length;
    const cancelled  = allBookings.filter(b => b.status === "cancelled").length;

    const completionRate = allBookings.length > 0
      ? ((completed / allBookings.length) * 100).toFixed(2)
      : 0;

    const totalEarnings = allBookings
      .filter(b => b.paymentStatus === "paid")
      .reduce((sum, b) => sum + b.totalAmount, 0);

    res.status(200).json({
      success: true,
      data: {
        period,
        totalBookings:    allBookings.length,
        completedBookings: completed,
        pendingBookings:  pending,
        acceptedBookings: accepted,
        cancelledBookings: cancelled,
        completionRate,
        totalEarnings,
        activeServices: services.filter(s => s.isActive).length,
        totalServices:  services.length
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
