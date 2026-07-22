const express = require("express");
const router  = express.Router();
const auth    = require("../middlewares/auth.middleware");

const {
  createBooking,
  getBookingById,
  acceptBooking,
  completeBooking,
  cancelBooking,
  getMyBookings,
  getProviderBookings
} = require("../controllers/booking.controller");

// ── User booking list — GET /bookings?status=&page=&limit=
// Docs show GET /bookings (not /bookings/my) as the main list endpoint
router.get("/",        auth, getMyBookings);

// Named sub-routes MUST come before /:id
router.get("/my",      auth, getMyBookings);        // legacy alias
router.get("/provider",auth, getProviderBookings);  // provider's bookings list

// Create booking
router.post("/", auth, createBooking);

// Single booking detail
router.get("/:id", auth, getBookingById);

// Status transitions — docs use PUT, PATCH kept as alias
router.put  ("/:id/accept",   auth, acceptBooking);
router.patch("/:id/accept",   auth, acceptBooking);

router.put  ("/:id/complete", auth, completeBooking);
router.patch("/:id/complete", auth, completeBooking);

router.put  ("/:id/cancel",   auth, cancelBooking);
router.patch("/:id/cancel",   auth, cancelBooking);

module.exports = router;