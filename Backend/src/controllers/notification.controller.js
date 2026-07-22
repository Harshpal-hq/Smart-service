const Notification = require("../models/notification.model");

/**
 * Notification Controller
 *
 * Provides REST endpoints for the notification bell icon.
 * All notifications are also emitted via socket.io in notification.service.js.
 *
 * Routes: /api/notifications
 */

function getPagination(query) {
  const page  = Math.max(1, parseInt(query.page)  || 1);
  const limit = Math.min(50,  Math.max(1, parseInt(query.limit) || 20));
  return { page, limit, skip: (page - 1) * limit };
}

// ── GET /notifications — Get all notifications for the current user ────────────

exports.getNotifications = async (req, res) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const { type, unreadOnly } = req.query;

    const filter = {
      recipient: req.user.id,
      isDeleted: false
    };

    if (type)             filter.type    = type;
    if (unreadOnly === "true") filter.isRead = false;

    const [notifications, total, unreadCount] = await Promise.all([
      Notification.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Notification.countDocuments(filter),
      Notification.countDocuments({ recipient: req.user.id, isRead: false, isDeleted: false })
    ]);

    res.status(200).json({
      success: true,
      data: notifications,
      unreadCount,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ── PATCH /notifications/:id/read — Mark single notification as read ──────────

exports.markAsRead = async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, recipient: req.user.id },
      { isRead: true, readAt: new Date() },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ message: "Notification not found" });
    }

    res.status(200).json({ success: true, data: notification });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ── PATCH /notifications/read-all — Mark all as read ─────────────────────────

exports.markAllAsRead = async (req, res) => {
  try {
    const result = await Notification.updateMany(
      { recipient: req.user.id, isRead: false, isDeleted: false },
      { isRead: true, readAt: new Date() }
    );

    res.status(200).json({
      success: true,
      message: `${result.modifiedCount} notifications marked as read`
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ── DELETE /notifications/:id — Soft delete one notification ─────────────────

exports.deleteNotification = async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, recipient: req.user.id },
      { isDeleted: true },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ message: "Notification not found" });
    }

    res.status(200).json({ success: true, message: "Notification deleted" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ── DELETE /notifications — Clear all notifications ───────────────────────────

exports.clearAll = async (req, res) => {
  try {
    await Notification.updateMany(
      { recipient: req.user.id, isDeleted: false },
      { isDeleted: true }
    );

    res.status(200).json({ success: true, message: "All notifications cleared" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ── GET /notifications/unread-count — Quick badge count ──────────────────────

exports.getUnreadCount = async (req, res) => {
  try {
    const count = await Notification.countDocuments({
      recipient: req.user.id,
      isRead:    false,
      isDeleted: false
    });

    res.status(200).json({ success: true, unreadCount: count });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
