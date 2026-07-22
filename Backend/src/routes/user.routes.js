const express = require("express");
const router = express.Router();
const { getProfile, updateProfile, uploadProfileImage } = require("../controllers/user.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const { uploadProfileImage: uploadMiddleware } = require("../middlewares/upload.middleware");

// GET profile
router.get("/profile", authMiddleware, getProfile);

// PUT or PATCH — both accepted per docs
router.patch("/profile", authMiddleware, updateProfile);

// Upload profile image (multipart/form-data, field: profileImage)
router.put("/profile-image", authMiddleware, uploadMiddleware, uploadProfileImage);

module.exports = router;