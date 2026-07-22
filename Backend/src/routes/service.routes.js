const express = require("express");
const router = express.Router();
const {
  createService,
  getAllService,
  getServiceById,
  updateService,
  deleteService
} = require("../controllers/service.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const roleMiddleware = require("../middlewares/role.middleware");
const { uploadServiceImages } = require("../middlewares/upload.middleware");

// Public routes
router.get("/", getAllService);
router.get("/:id", getServiceById);

// Provider / Admin routes
// POST uses multipart/form-data for image upload (max 5 images)
router.post(
  "/",
  authMiddleware,
  roleMiddleware(["provider", "admin"]),
  uploadServiceImages,
  createService
);

router.put(
  "/:id",
  authMiddleware,
  roleMiddleware(["provider", "admin"]),
  updateService
);

router.delete(
  "/:id",
  authMiddleware,
  roleMiddleware(["provider", "admin"]),
  deleteService
);

module.exports = router;
