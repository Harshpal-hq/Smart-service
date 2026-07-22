const User    = require("../models/user.model");
const Service = require("../models/service.model");
const Booking = require("../models/booking.model");
const Payment = require("../models/payment.model");

// ─── helpers ─────────────────────────────────────────────────────────────────

function getPagination(query) {
  const page  = Math.max(1, parseInt(query.page)  || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit) || 10));
  return { page, limit, skip: (page - 1) * limit };
}

// ─── GET ALL USERS — with role/status filter + pagination ────────────────────

async function getAllUsers(req, res) {
  try {
    const { role, status } = req.query;
    const { page, limit, skip } = getPagination(req.query);

    const filter = {};
    if (role)   filter.role    = role;
    if (status === "banned")  filter.isBanned = true;
    if (status === "active")  filter.isBanned = { $ne: true };

    const [users, total] = await Promise.all([
      User.find(filter).select("-password").sort({ createdAt: -1 }).skip(skip).limit(limit),
      User.countDocuments(filter)
    ]);

    res.json({
      success: true,
      data: users,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

// ─── DELETE USER ─────────────────────────────────────────────────────────────

async function deleteUser(req, res) {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ success: true, message: "User deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

// ─── GET ALL SERVICES — with pagination ──────────────────────────────────────

async function getAllServices(req, res) {
  try {
    const { page, limit, skip } = getPagination(req.query);

    const [services, total] = await Promise.all([
      Service.find().populate("provider", "name email").sort({ createdAt: -1 }).skip(skip).limit(limit),
      Service.countDocuments()
    ]);

    res.json({
      success: true,
      data: services,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

// ─── DELETE SERVICE ───────────────────────────────────────────────────────────

async function deleteService(req, res) {
  try {
    const service = await Service.findByIdAndDelete(req.params.id);
    if (!service) return res.status(404).json({ message: "Service not found" });
    res.json({ success: true, message: "Service deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

// ─── GET ALL BOOKINGS — with status filter + pagination ───────────────────────

async function getAllBookings(req, res) {
  try {
    const { status } = req.query;
    const { page, limit, skip } = getPagination(req.query);

    const filter = {};
    if (status) filter.status = status;

    const [bookings, total] = await Promise.all([
      Booking.find(filter)
        .populate("user",    "name email")
        .populate("service", "title price")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Booking.countDocuments(filter)
    ]);

    res.json({
      success: true,
      data: bookings,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

// ─── DASHBOARD STATS — includes totalRevenue + activeBookings ────────────────

async function getDashboardStats(req, res) {
  try {
    const now       = new Date();
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

    const [
      totalUsers,
      totalProviders,
      totalServices,
      totalBookings,
      completedBookings,
      pendingBookings,
      activeBookings,
      totalRevenueResult,
      thisMonthBookings,
      lastMonthBookings
    ] = await Promise.all([
      User.countDocuments({ role: "user" }),
      User.countDocuments({ role: "provider" }),
      Service.countDocuments(),
      Booking.countDocuments(),
      Booking.countDocuments({ status: "completed" }),
      Booking.countDocuments({ status: "pending" }),
      Booking.countDocuments({ status: { $in: ["pending", "accepted", "in-progress"] } }),
      Payment.aggregate([
        { $match: { status: "completed" } },
        { $group: { _id: null, total: { $sum: "$amount" } } }
      ]),
      Booking.countDocuments({ createdAt: { $gte: thisMonth } }),
      Booking.countDocuments({ createdAt: { $gte: lastMonth, $lt: thisMonth } })
    ]);

    const totalRevenue  = totalRevenueResult[0]?.total || 0;
    const monthlyGrowth = lastMonthBookings > 0
      ? parseFloat((((thisMonthBookings - lastMonthBookings) / lastMonthBookings) * 100).toFixed(1))
      : 100;

    res.json({
      success: true,
      data: {
        totalUsers,
        totalProviders,
        totalServices,
        totalBookings,
        completedBookings,
        pendingBookings,
        activeBookings,
        totalRevenue,
        monthlyGrowth
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

// ─── UPDATE USER ─────────────────────────────────────────────────────────────

async function updateUser(req, res) {
  try {
    const { role, isBanned, bannedReason } = req.body;

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (role)                      user.role     = role;
    if (typeof isBanned !== "undefined") {
      user.isBanned = isBanned;
      if (isBanned && bannedReason) {
        user.bannedReason = bannedReason;
        user.bannedAt     = new Date();
      } else if (!isBanned) {
        user.bannedReason = null;
        user.bannedAt     = null;
      }
    }

    await user.save();
    const updatedUser = await User.findById(user._id).select("-password");
    res.json({ success: true, message: "User updated successfully", data: updatedUser });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

// ─── BAN / UNBAN USER ────────────────────────────────────────────────────────

async function banUser(req, res) {
  try {
    const { reason } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isBanned: true, bannedReason: reason || "Account suspended by admin", bannedAt: new Date() },
      { new: true }
    ).select("-password");

    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ success: true, message: "User banned successfully", data: user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function unbanUser(req, res) {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isBanned: false, bannedReason: null, bannedAt: null },
      { new: true }
    ).select("-password");

    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ success: true, message: "User unbanned successfully", data: user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

// ─── UPDATE BOOKING ──────────────────────────────────────────────────────────

async function updateBooking(req, res) {
  try {
    const { status, totalAmount, notes } = req.body;

    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    if (status)      booking.status      = status;
    if (totalAmount) booking.totalAmount = totalAmount;
    if (notes)       booking.notes       = notes;

    await booking.save();

    const updated = await Booking.findById(booking._id)
      .populate("user",    "name email")
      .populate("service", "title price");

    res.json({ success: true, message: "Booking updated successfully", data: updated });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function updateBookingStatus(req, res) {
  try {
    const { status } = req.body;
    const validStatuses = ["pending", "accepted", "in-progress", "completed", "cancelled"];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    )
      .populate("user",    "name email")
      .populate("service", "title price");

    if (!booking) return res.status(404).json({ message: "Booking not found" });

    res.json({ success: true, message: "Booking status updated", data: booking });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

// ─── GET ALL PROVIDERS ───────────────────────────────────────────────────────

async function getAllProviders(req, res) {
  try {
    const { page, limit, skip } = getPagination(req.query);

    const [providers, total] = await Promise.all([
      User.find({ role: "provider" }).select("-password").sort({ createdAt: -1 }).skip(skip).limit(limit),
      User.countDocuments({ role: "provider" })
    ]);

    res.json({
      success: true,
      data: providers,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

// ─── APPROVE / REJECT PROVIDER KYC ──────────────────────────────────────────

async function approveProviderKyc(req, res) {
  try {
    const user = await User.findById(req.params.id);
    if (!user)                     return res.status(404).json({ message: "Provider not found" });
    if (user.role !== "provider")  return res.status(400).json({ message: "User is not a provider" });

    user.isKycVerified = true;
    if (user.kyc) { user.kyc.status = "verified"; user.kyc.approvedAt = new Date(); }
    await user.save();

    const updated = await User.findById(user._id).select("-password");
    res.json({ success: true, message: "Provider KYC approved", data: updated });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function rejectProviderKyc(req, res) {
  try {
    const { reason } = req.body;
    const user = await User.findById(req.params.id);
    if (!user)                     return res.status(404).json({ message: "Provider not found" });
    if (user.role !== "provider")  return res.status(400).json({ message: "User is not a provider" });

    user.isKycVerified = false;
    if (user.kyc) { user.kyc.status = "rejected"; user.kyc.rejectedReason = reason || "KYC rejected by admin"; }
    await user.save();

    const updated = await User.findById(user._id).select("-password");
    res.json({ success: true, message: "Provider KYC rejected", data: updated });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

// ─── GET ALL PAYMENTS — with status filter + pagination ───────────────────────

async function getAllPayments(req, res) {
  try {
    const { status, startDate, endDate } = req.query;
    const { page, limit, skip } = getPagination(req.query);

    const filter = {};
    if (status) filter.status = status;
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate)   filter.createdAt.$lte = new Date(endDate);
    }

    const [payments, total] = await Promise.all([
      Payment.find(filter)
        .populate("bookingId", "user service status")
        .populate("userId",    "name email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Payment.countDocuments(filter)
    ]);

    res.json({
      success: true,
      data: payments,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

module.exports = {
  getAllUsers,
  deleteUser,
  updateUser,
  banUser,
  unbanUser,
  getAllServices,
  deleteService,
  getAllBookings,
  updateBooking,
  updateBookingStatus,
  getDashboardStats,
  getAllProviders,
  approveProviderKyc,
  rejectProviderKyc,
  getAllPayments
};