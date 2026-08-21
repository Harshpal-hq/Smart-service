# ⚙️ Smart Service — Backend API & Realtime Server

This directory contains the Node.js, Express 5, MongoDB, Redis, and Socket.io backend application for the **Smart Service** platform.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-smart--service--kappa.vercel.app-22c55e?style=for-the-badge&logo=vercel)](https://smart-service-kappa.vercel.app/)

For full platform documentation, environment variable specifications, and system architecture details, please visit the root [README.md](../README.md).

## 🚀 Quick Start (Backend)

```bash
# 1. Install dependencies
npm install

# 2. Setup environment variables
cp .env.example .env
# Edit .env with your MongoDB, Redis, Cloudinary, Razorpay & SMTP credentials

# 3. Start development server with Nodemon
npm run dev

# 4. Production start
npm start
```

## 🛠 Features & Security
- **Express 5.2** API with Modular Route Handling
- **MongoDB 7 / Mongoose 9** Schemas for Users, Services, Bookings, Payments, KYC, Notifications & Reviews
- **Socket.io 4.8** Real-time WebSockets Engine
- **Redis 5** Caching & Rate-Limiting layer
- **Razorpay SDK** Integration with Payment Verification & Webhook Handling
- **Cloudinary** Document & Image Storage Middleware
- **Security Protocols**: Helmet, Express Mongo Sanitize, JWT Dual Token Architecture, CORS Policy, Rate Limiters
