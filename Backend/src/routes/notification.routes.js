const express = require("express");
const router  = express.Router();
const auth    = require("../middlewares/auth.middleware");
const notificationController = require("../controllers/notification.controller");

// All routes are protected
router.use(auth);

// GET  /notifications?type=&unreadOnly=&page=&limit=
router.get("/",             notificationController.getNotifications);

// GET  /notifications/unread-count  — badge count (must be before /:id)
router.get("/unread-count", notificationController.getUnreadCount);

// PATCH /notifications/read-all
router.patch("/read-all",   notificationController.markAllAsRead);

// DELETE /notifications — clear all
router.delete("/",          notificationController.clearAll);

// PATCH /notifications/:id/read
router.patch("/:id/read",   notificationController.markAsRead);

// DELETE /notifications/:id
router.delete("/:id",       notificationController.deleteNotification);

module.exports = router;
