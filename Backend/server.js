const http = require('http');
require('dotenv').config();
require('./src/config/db');
const app = require('./src/app');
const { connectRedis } = require("./src/config/redis");
const { initializeSocket } = require('./src/config/socket');

// Connect to Redis
connectRedis();

// Create HTTP server for Socket.io
const server = http.createServer(app);

// Initialize Socket.io
initializeSocket(server);

// Global error handler for uncaught exceptions
process.on('unhandledRejection', (err) => {
    console.error('Unhandled Rejection:', err);
});

process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception:', err);
    process.exit(1);
});

const port = process.env.PORT || 3000;

server.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
});