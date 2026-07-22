const router = require("express").Router();
const paymentController = require("../controllers/payment.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const roleMiddleware = require("../middlewares/role.middleware");

// All payment routes require authentication
router.use(authMiddleware);

// FIX: Specific named sub-paths MUST come before the /:paymentId wildcard
// or Express will match them as IDs first.

// Provider earnings
router.get("/provider/earnings", roleMiddleware(["provider"]), paymentController.getProviderEarnings);

// Admin routes
router.get("/admin/all-payments", roleMiddleware(["admin"]), paymentController.getAllPayments);
router.get("/admin/stats", roleMiddleware(["admin"]), paymentController.getPaymentStats);

// User payments (list)
router.get("/", paymentController.getUserPayments);

// Create payment
router.post("/create", paymentController.createPayment);

// Process payment (Razorpay callback)
router.post("/process", paymentController.processPayment);

// Get payment details by ID  — must come AFTER named routes
router.get("/:paymentId", paymentController.getPaymentDetails);

// Process refund — paymentId from params
router.post("/:paymentId/refund", paymentController.processRefund);

module.exports = router;
