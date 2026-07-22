const User = require("../models/user.model");
const { uploadToCloudinary } = require("../services/cloudinary.service");

// GET /users/profile
async function getProfile(req, res) {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    res.status(200).json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

// PUT or PATCH /users/profile
async function updateProfile(req, res) {
  try {
    // Only allow safe fields to be updated (no role, password, etc.)
    const allowedFields = ["name", "phone", "address"];
    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ success: false, message: "No valid fields to update" });
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: updates },
      { new: true, runValidators: true }
    ).select("-password");

    res.status(200).json({ success: true, message: "Profile updated successfully", data: user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

// PUT /users/profile-image
async function uploadProfileImage(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "No image file provided" });
    }

    // Upload to Cloudinary under the 'smartservice/profiles' folder
    const result = await uploadToCloudinary(req.file.path, "smartservice/profiles");

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { profileImage: result.url },
      { new: true }
    ).select("-password");

    res.status(200).json({
      success: true,
      message: "Profile image updated",
      data: { profileImage: result.url, user }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

module.exports = { getProfile, updateProfile, uploadProfileImage };