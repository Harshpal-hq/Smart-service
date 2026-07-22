/**
 * Cloudinary Service
 * Re-exports all upload/delete helpers from config/cloudinary.js
 * so controllers can import from one consistent place.
 */
const {
  uploadToCloudinary,
  uploadMultipleToCloudinary,
  deleteFromCloudinary,
  deleteMultipleFromCloudinary
} = require("../config/cloudinary");

module.exports = {
  uploadToCloudinary,
  uploadMultipleToCloudinary,
  deleteFromCloudinary,
  deleteMultipleFromCloudinary
};
