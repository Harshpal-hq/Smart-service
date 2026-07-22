const Review  = require("../models/review.model");
const Booking = require("../models/booking.model");
const Service = require("../models/service.model");

// ─── helpers ─────────────────────────────────────────────────────────────────

function getPagination(query) {
  const page  = Math.max(1, parseInt(query.page)  || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit) || 10));
  return { page, limit, skip: (page - 1) * limit };
}

// ─── POST /reviews — Add a review ────────────────────────────────────────────

exports.addReview = async (req, res) => {
  try {
    const { bookingId, serviceId, rating, comment } = req.body;

    if (!serviceId || !rating) {
      return res.status(400).json({ message: "serviceId and rating are required" });
    }

    // Verify the user completed this booking
    const bookingQuery = { user: req.user.id, service: serviceId, status: "completed" };
    if (bookingId) bookingQuery._id = bookingId;

    const booking = await Booking.findOne(bookingQuery);
    if (!booking) {
      return res.status(400).json({ message: "You can only review completed bookings" });
    }

    // Prevent duplicate review per service
    const existing = await Review.findOne({ user: req.user.id, service: serviceId });
    if (existing) {
      return res.status(400).json({ message: "You have already reviewed this service" });
    }

    const review = await Review.create({
      user:    req.user.id,
      service: serviceId,
      booking: bookingId || booking._id,
      rating:  Number(rating),
      comment: comment || null
    });

    // Update service's average rating
    const allReviews = await Review.find({ service: serviceId });
    const avgRating  = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;

    await Service.findByIdAndUpdate(serviceId, {
      rating:       parseFloat(avgRating.toFixed(1)),
      totalReviews: allReviews.length
    });

    const populated = await Review.findById(review._id).populate("user", "name profileImage");

    res.status(201).json({
      success: true,
      message: "Review added successfully",
      data: populated
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ─── GET /reviews — Get reviews by serviceId query param or route param ───────

exports.getReviews = async (req, res) => {
  try {
    // Support both ?serviceId= (docs) and /:serviceId (legacy route)
    const serviceId = req.query.serviceId || req.params.serviceId;

    if (!serviceId) {
      return res.status(400).json({ message: "serviceId is required" });
    }

    const { page, limit, skip } = getPagination(req.query);

    const [reviews, total] = await Promise.all([
      Review.find({ service: serviceId })
        .populate("user", "name profileImage")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Review.countDocuments({ service: serviceId })
    ]);

    res.status(200).json({
      success: true,
      data: reviews,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};