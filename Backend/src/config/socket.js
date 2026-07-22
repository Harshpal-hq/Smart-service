const socketIO = require("socket.io");
const jwt = require("jsonwebtoken");

let io;

/**
 * Initialize Socket.io with Express server
 * @param {HTTP.Server} server - Express HTTP server
 * @returns {socketIO.Server} - Socket.io instance
 */
const initializeSocket = (server) => {
  io = socketIO(server, {
    cors: {
      origin: process.env.FRONTEND_URL || "http://localhost:5173",
      methods: ["GET", "POST"],
      credentials: true
    }
  });

  // Authentication middleware for socket connections
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth.token;

      if (!token) {
        return next(new Error("Authentication failed"));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      socket.userRole = decoded.role;
      next();
    } catch (error) {
      next(new Error("Authentication failed"));
    }
  });

  // Connection handler
  io.on("connection", (socket) => {
    console.log(`User connected: ${socket.userId}`);

    // Join user-specific room
    socket.join(`user:${socket.userId}`);

    // Join role-specific room
    socket.join(`role:${socket.userRole}`);

    // Handle disconnect
    socket.on("disconnect", () => {
      console.log(`User disconnected: ${socket.userId}`);
    });

    // Notification events
    socket.on("send-notification", (data) => {
      // Broadcast notification to specific user
      io.to(`user:${data.recipientId}`).emit("receive-notification", {
        message: data.message,
        type: data.type,
        timestamp: new Date()
      });
    });

    // Booking events
    socket.on("booking-update", (data) => {
      // Notify provider about new booking
      io.to(`user:${data.providerId}`).emit("new-booking", {
        bookingId: data.bookingId,
        serviceTitle: data.serviceTitle,
        userPhone: data.userPhone,
        timestamp: new Date()
      });
    });

    socket.on("booking-accepted", (data) => {
      // Notify user that booking was accepted
      io.to(`user:${data.userId}`).emit("booking-accepted", {
        bookingId: data.bookingId,
        providerName: data.providerName,
        timestamp: new Date()
      });
    });

    // Chat/messaging events
    socket.on("send-message", (data) => {
      io.to(`user:${data.recipientId}`).emit("receive-message", {
        senderId: socket.userId,
        message: data.message,
        timestamp: new Date()
      });
    });

    // Provider status events
    socket.on("provider-online", (data) => {
      socket.broadcast.emit("provider-status-update", {
        providerId: socket.userId,
        status: "online",
        location: data.location
      });
    });

    socket.on("provider-offline", () => {
      socket.broadcast.emit("provider-status-update", {
        providerId: socket.userId,
        status: "offline"
      });
    });

    // Real-time tracking
    socket.on("location-update", (data) => {
      io.to(`booking:${data.bookingId}`).emit("provider-location", {
        latitude: data.latitude,
        longitude: data.longitude,
        timestamp: new Date()
      });
    });
  });

  return io;
};

/**
 * Get Socket.io instance
 * @returns {socketIO.Server}
 */
const getIO = () => {
  if (!io) {
    throw new Error("Socket.io not initialized");
  }
  return io;
};

/**
 * Emit event to specific user
 */
const emitToUser = (userId, event, data) => {
  getIO().to(`user:${userId}`).emit(event, data);
};

/**
 * Emit event to all users with specific role
 */
const emitToRole = (role, event, data) => {
  getIO().to(`role:${role}`).emit(event, data);
};

/**
 * Emit event to all users
 */
const broadcastEvent = (event, data) => {
  getIO().emit(event, data);
};

module.exports = {
  initializeSocket,
  getIO,
  emitToUser,
  emitToRole,
  broadcastEvent
};
