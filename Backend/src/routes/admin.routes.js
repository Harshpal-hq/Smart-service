const express = require("express");
const router = express.Router();

const adminController = require("../controllers/admin.controller");
const adminKycController = require("../controllers/adminKyc.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const roleMiddleware = require("../middlewares/role.middleware");

router.use(authMiddleware, roleMiddleware(["admin"]));

// KYC Review Routes
router.get("/kyc/pending", adminKycController.getPendingKyc);
router.put("/kyc/approve/:id", adminKycController.approveKyc);
router.put("/kyc/reject/:id", adminKycController.rejectKyc);

// User routes
router.get("/users", adminController.getAllUsers);
router.put("/users/:id", adminController.updateUser);
router.patch("/users/:id/ban", adminController.banUser);
router.patch("/users/:id/unban", adminController.unbanUser);
router.delete("/users/:id", adminController.deleteUser);

// Service routes
router.get("/services", adminController.getAllServices);
router.delete("/services/:id", adminController.deleteService);

// Booking routes
router.get("/bookings", adminController.getAllBookings);
router.put("/bookings/:id", adminController.updateBooking);
router.patch("/bookings/:id/status", adminController.updateBookingStatus);

// Provider routes
router.get("/providers", adminController.getAllProviders);
router.patch("/providers/:id/kyc/approve", adminController.approveProviderKyc);
router.patch("/providers/:id/kyc/reject", adminController.rejectProviderKyc);

// Payment routes
router.get("/payments", adminController.getAllPayments);

// Dashboard stats
router.get("/dashboard", adminController.getDashboardStats);

module.exports = router;
