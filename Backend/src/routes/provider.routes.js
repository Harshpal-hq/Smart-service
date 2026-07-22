const express = require("express");
const router  = express.Router();

const auth           = require("../middlewares/auth.middleware");
const roleMiddleware = require("../middlewares/role.middleware");
const { uploadKycDocuments, uploadSingleKyc } = require("../middlewares/upload.middleware");
const providerController = require("../controllers/provider.controller");
const providerKycController = require("../controllers/providerKyc.controller");

// All routes require authentication + provider role
router.use(auth, roleMiddleware(["provider"]));

// KYC - Legacy Status Checks
router.get ("/kyc-status", providerController.getKycStatus);
router.post("/submit-kyc", uploadKycDocuments, providerController.submitKyc);

// KYC - New Detailed wizard module endpoints
router.get ("/kyc", providerKycController.getKyc);
router.post("/kyc", providerKycController.submitKyc);
router.put ("/kyc", providerKycController.saveDraft);
router.post("/kyc/upload", uploadSingleKyc, providerKycController.uploadKycFile);

// Services
router.get("/services", providerController.getProviderServices);

// Bookings — was missing from the API
router.get("/bookings", providerController.getProviderBookings);

// Earnings
router.get("/earnings", providerController.getProviderEarnings);

// Analytics
router.get("/analytics", providerController.getProviderAnalytics);

module.exports = router;
