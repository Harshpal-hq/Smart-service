const router = require("express").Router();

router.use('/users', require('./user.routes'));
router.use('/auth', require('./auth.routes'));
router.use('/services', require('./service.routes'));
router.use("/admin", require("./admin.routes"));
router.use("/provider", require("./provider.routes"));
router.use("/bookings", require("./booking.routes"));
router.use("/payments", require("./payment.routes"));
router.use("/reviews", require("./review.routes"));
router.use("/notifications", require("./notification.routes"));

if (process.env.NODE_ENV !== 'production') {
  router.use('/debug', require('./debug.routes'));
}

module.exports = router;
