const Booking = require("../models/booking.model");
const Service = require("../models/service.model");
const User = require("../models/user.model");
const {
  sendBookingConfirmationEmail,
  sendBookingStatusEmail
} = require("../services/email.service");
const { emitToUser } = require("../config/socket");

// ─── helpers ─────────────────────────────────────────────────────────────────

function getPagination(query) {
  const page  = Math.max(1, parseInt(query.page)  || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit) || 10));
  return { page, limit, skip: (page - 1) * limit };
}

// ─── CREATE BOOKING ───────────────────────────────────────────────────────────

exports.createBooking = async (req, res) => {
  try {
    const { serviceId, bookingDate, timeSlot, description, notes, address } = req.body;

    if (!serviceId) return res.status(400).json({ message: "serviceId is required" });

    const service = await Service.findById(serviceId).populate("provider", "name");
    if (!service) return res.status(404).json({ message: "Service not found" });

    if (service.provider._id.toString() === req.user.id) {
      return res.status(400).json({ message: "You cannot book your own service" });
    }

    const booking = await Booking.create({
      user:        req.user.id,
      service:     service._id,
      bookingDate: bookingDate || new Date(),
      timeSlot:    timeSlot   || null,
      totalAmount: service.price,
      notes:       notes || description || null,
      address:     address || null
    });

    const populated = await Booking.findById(booking._id)
      .populate("service", "title price category")
      .populate("user",    "name email phone");

    // ── Socket: notify provider of new booking ───────────────────────────────
    try {
      emitToUser(service.provider._id.toString(), "new-booking", {
        bookingId:   booking._id,
        serviceName: service.title,
        userPhone:   populated.user.phone || null,
        timestamp:   new Date()
      });
    } catch (_) { /* socket not required for response */ }

    // ── Email: booking confirmation to user (non-blocking) ───────────────────
    if (populated.user.email) {
      sendBookingConfirmationEmail(populated.user.email, {
        serviceName:  service.title,
        bookingDate:  new Date(booking.bookingDate).toLocaleDateString("en-IN"),
        providerName: service.provider.name,
        amount:       service.price
      }).catch(err => console.error("Booking confirmation email error:", err));
    }

    res.status(201).json({
      success: true,
      message: "Booking created successfully",
      data: populated
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ─── GET BOOKING BY ID ────────────────────────────────────────────────────────

exports.getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate("service", "title price category provider")
      .populate("user",    "name email");

    if (!booking) return res.status(404).json({ message: "Booking not found" });

    const isUser     = booking.user._id.toString() === req.user.id;
    const isProvider = booking.service.provider &&
                       booking.service.provider.toString() === req.user.id;

    if (!isUser && !isProvider && req.user.role !== "admin") {
      return res.status(403).json({ message: "Not authorized" });
    }

    res.status(200).json({ success: true, data: booking });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ─── ACCEPT BOOKING (Provider) ────────────────────────────────────────────────

exports.acceptBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate("service")
      .populate("user", "name email");

    if (!booking) return res.status(404).json({ message: "Booking not found" });

    if (booking.service.provider.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized" });
    }

    if (booking.status !== "pending") {
      return res.status(400).json({ message: `Cannot accept a booking with status: ${booking.status}` });
    }

    booking.status = "accepted";
    await booking.save();

    // ── Socket: notify user booking was accepted ─────────────────────────────
    try {
      const provider = await User.findById(req.user.id).select("name");
      emitToUser(booking.user._id.toString(), "booking-accepted", {
        bookingId:    booking._id,
        providerName: provider?.name,
        timestamp:    new Date()
      });
    } catch (_) {}

    // ── Email ────────────────────────────────────────────────────────────────
    if (booking.user.email) {
      sendBookingStatusEmail(booking.user.email, {
        userName:    booking.user.name,
        serviceName: booking.service.title,
        status:      "accepted",
        bookingDate: new Date(booking.bookingDate).toLocaleDateString("en-IN")
      }).catch(err => console.error("Accept email error:", err));
    }

    res.status(200).json({ success: true, message: "Booking accepted", data: booking });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ─── COMPLETE BOOKING (Provider) ──────────────────────────────────────────────

exports.completeBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate("service")
      .populate("user", "name email");

    if (!booking) return res.status(404).json({ message: "Booking not found" });

    if (booking.service.provider.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized" });
    }

    if (!["accepted", "in-progress"].includes(booking.status)) {
      return res.status(400).json({ message: `Cannot complete a booking with status: ${booking.status}` });
    }

    booking.status = "completed";
    await booking.save();

    // ── Socket ───────────────────────────────────────────────────────────────
    try {
      emitToUser(booking.user._id.toString(), "booking-completed", {
        bookingId:   booking._id,
        serviceName: booking.service.title,
        timestamp:   new Date()
      });
    } catch (_) {}

    // ── Email ────────────────────────────────────────────────────────────────
    if (booking.user.email) {
      sendBookingStatusEmail(booking.user.email, {
        userName:    booking.user.name,
        serviceName: booking.service.title,
        status:      "completed",
        bookingDate: new Date(booking.bookingDate).toLocaleDateString("en-IN")
      }).catch(err => console.error("Complete email error:", err));
    }

    res.status(200).json({ success: true, message: "Booking completed", data: booking });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ─── CANCEL BOOKING ───────────────────────────────────────────────────────────

exports.cancelBooking = async (req, res) => {
  try {
    const { reason } = req.body;

    const booking = await Booking.findById(req.params.id)
      .populate("service")
      .populate("user", "name email");

    if (!booking) return res.status(404).json({ message: "Booking not found" });

    const isUser     = booking.user._id.toString() === req.user.id;
    const isProvider = booking.service &&
                       booking.service.provider.toString() === req.user.id;

    if (!isUser && !isProvider && req.user.role !== "admin") {
      return res.status(403).json({ message: "Not authorized" });
    }

    if (["completed", "cancelled"].includes(booking.status)) {
      return res.status(400).json({ message: `Cannot cancel a booking with status: ${booking.status}` });
    }

    booking.status = "cancelled";
    booking.cancellationReason = reason || null;
    await booking.save();

    // ── Socket ───────────────────────────────────────────────────────────────
    try {
      emitToUser(booking.user._id.toString(), "booking-cancelled", {
        bookingId:   booking._id,
        serviceName: booking.service.title,
        reason:      reason || null,
        timestamp:   new Date()
      });
    } catch (_) {}

    // ── Email ────────────────────────────────────────────────────────────────
    if (booking.user.email) {
      sendBookingStatusEmail(booking.user.email, {
        userName:    booking.user.name,
        serviceName: booking.service.title,
        status:      "cancelled",
        bookingDate: new Date(booking.bookingDate).toLocaleDateString("en-IN"),
        reason:      reason || null
      }).catch(err => console.error("Cancel email error:", err));
    }

    res.status(200).json({ success: true, message: "Booking cancelled", data: booking });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ─── GET MY BOOKINGS (User) — with pagination ─────────────────────────────────

exports.getMyBookings = async (req, res) => {
  try {
    const { status } = req.query;
    const { page, limit, skip } = getPagination(req.query);

    const query = { user: req.user.id };
    if (status) query.status = status;

    const [bookings, total] = await Promise.all([
      Booking.find(query)
        .populate("service", "title price category images")
        .populate("user",    "name email")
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
  } catch (err) {
    res.status(500).json({ error: err.message });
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
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
