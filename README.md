# 🛠️ Smart Service — On-Demand Service Marketplace Platform

[![Live Demo](https://img.shields.io/badge/Live%20Demo-smart--service--kappa.vercel.app-22c55e?style=for-the-badge&logo=vercel)](https://smart-service-kappa.vercel.app/)
[![React 19](https://img.shields.io/badge/React-19.2.4-61DAFB?style=for-the-badge&logo=react)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8.0-646CFF?style=for-the-badge&logo=vite)](https://vitejs.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-v18+-339933?style=for-the-badge&logo=node.js)](https://nodejs.org/)
[![Express 5](https://img.shields.io/badge/Express-5.2-000000?style=for-the-badge&logo=express)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-7.1-47A248?style=for-the-badge&logo=mongodb)](https://www.mongodb.com/)
[![Redis](https://img.shields.io/badge/Redis-5.11-DC382D?style=for-the-badge&logo=redis)](https://redis.io/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4.0-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)

**Smart Service** is an end-to-end, production-grade On-Demand Local Services Marketplace designed to bridge the gap between service seekers (customers) and verified home service professionals (electricians, plumbers, carpenters, cleaning experts, appliance repair specialists, etc.).

🔗 **Live Platform URL**: [https://smart-service-kappa.vercel.app/](https://smart-service-kappa.vercel.app/)

---

## 📖 Table of Contents

- [Features](#-features)
  - [Customer Portal](#1-customer-portal)
  - [Provider Portal & KYC Workflow](#2-provider-portal--kyc-workflow)
  - [Admin Governance Panel](#3-admin-governance-panel)
  - [Real-Time WebSockets & Notifications](#4-real-time-websockets--notifications)
  - [Payment Gateway & Financial Security](#5-payment-gateway--financial-security)
- [Architecture & Tech Stack](#-architecture--tech-stack)
- [Project Directory Structure](#-project-directory-structure)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Backend Setup](#1-backend-setup)
  - [Frontend Setup](#2-frontend-setup)
- [Environment Variables](#-environment-variables)
  - [Backend (`Backend/.env`)](#backend-backendenv)
  - [Frontend (`Frontend/.env`)](#frontend-frontendenv)
- [API Endpoints Reference](#-api-endpoints-reference)
- [Deployment](#-deployment)
- [Security & Production Readiness](#-security--production-readiness)
- [License & Acknowledgments](#-license--acknowledgments)

---

## ✨ Features

### 1. 👤 Customer Portal
- **Service Discovery & Search**: Filter home services by category, location, pricing tier, and customer ratings.
- **Dynamic Booking Engine**: Choose appointment date/time slots, upload service location details, and specify service requirements.
- **Real-Time Booking Lifecycle Tracking**: Monitor booking state transitions (`Pending` ➔ `Confirmed` ➔ `In-Progress` ➔ `Completed` / `Cancelled`).
- **Seamless Checkout**: Pay securely via Razorpay (UPI, Credit/Debit cards, NetBanking, Wallets) or select Cash on Service.
- **Rating & Reviews System**: Leave verified customer reviews, ratings, and feedback for service providers.
- **User Profile Management**: Update personal credentials, address book, avatar, and view booking history.

### 2. 🧰 Provider Portal & KYC Workflow
- **Multi-Step KYC Verification Wizard**: Upload Government ID (Aadhaar/PAN/Passport), Professional Certifications, Bank Account details, and Address Proof.
- **KYC Status Tracking**: Monitor approval status (`Pending Review`, `Verified`, `Rejected` with admin feedback).
- **Service Catalog Management**: Add custom services, set pricing tiers, define coverage zones, and toggle active availability.
- **Job Booking Management**: Receive real-time job requests, accept or reject bookings, update status, and manage active service queues.
- **Earnings & Analytics Dashboard**: Track total earnings, completed jobs, pending payouts, and customer ratings.

### 3. 🛡️ Admin Governance Panel
- **System Analytics Overview**: Master metrics dashboard tracking total platform revenue, total users, active providers, and booking conversion rates.
- **KYC Audit Desk**: Review submitted provider documents, verify identity integrity, approve applications, or reject with reason notes.
- **Provider & User Moderation**: Manage user roles, suspend or activate provider accounts, and monitor user compliance.
- **Global Service Catalog Control**: Create, update, or deprecate platform service categories and standardized pricing structures.
- **Payment & Transaction Audits**: Oversee platform transactions, Razorpay webhook logs, and refund triggers.

### 4. ⚡ Real-Time WebSockets & Notifications
- **Instant In-App Alerts**: Powered by Socket.io for immediate notifications when a booking request is accepted, updated, or completed.
- **Email Dispatch System**: Automated transaction emails and OTP verification via Nodemailer.
- **Notification Inbox**: Mark as read, clear history, and view categorized alert logs.

### 5. 💳 Payment Gateway & Financial Security
- **Razorpay Integration**: Full sandbox and production payment gateway integration with HMAC SHA256 signature verification.
- **Webhook Resilience**: Webhook endpoint to sync order states asynchronously and handle dropped connections.

---

## 🏗 Architecture & Tech Stack

```mermaid
graph TD
    Client[React 19 + Vite Frontend\n(Vercel Hosting)] -->|REST API & WebSockets| Server[Node.js + Express 5 Backend\n(Render / Cloud)]
    Server -->|Mongoose ORM| DB[(MongoDB Atlas Database)]
    Server -->|Caching & Sessions| Redis[(Redis Storage)]
    Server -->|Media Storage| Cloudinary[Cloudinary CDN]
    Server -->|Payment Processing| Razorpay[Razorpay Payment API]
    Server -->|Realtime Events| Sockets[Socket.io Engine]
    Server -->|Email Alerts| SMTP[SMTP / Nodemailer]
```

### 💻 Frontend Tech Stack
- **Framework**: [React 19](https://react.dev/) + [Vite 8](https://vitejs.dev/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Animations**: [Framer Motion 11](https://www.framer.com/motion/)
- **Routing**: [React Router v7](https://reactrouter.com/)
- **State & Forms**: [React Hook Form](https://react-hook-form.com/) + [Zod Schema Validation](https://zod.dev/)
- **HTTP Client**: [Axios](https://axios-http.com/)
- **WebSockets**: [Socket.io Client](https://socket.io/)
- **Icons & UI**: [Lucide React](https://lucide.dev/) & [React Icons](https://react-icons.github.io/react-icons/)
- **Notifications**: [React Hot Toast](https://react-hot-toast.com/)

### ⚙️ Backend Tech Stack
- **Runtime**: [Node.js](https://nodejs.org/) (ES6 / CommonJS)
- **Web Framework**: [Express 5.2](https://expressjs.com/)
- **Database**: [MongoDB](https://www.mongodb.com/) via [Mongoose 9.2](https://mongoosejs.com/)
- **Caching & Rate Limiting**: [Redis](https://redis.io/) + [express-rate-limit](https://www.npmjs.com/package/express-rate-limit)
- **Realtime Server**: [Socket.io 4.8](https://socket.io/)
- **Authentication**: JWT (Access + Refresh Token Strategy) + Bcrypt
- **Cloud Storage**: [Cloudinary](https://cloudinary.com/) (Multer upload middleware)
- **Payments**: [Razorpay Node SDK](https://razorpay.com/)
- **Security**: [Helmet](https://helmetjs.github.io/), [express-mongo-sanitize](https://www.npmjs.com/package/express-mongo-sanitize), CORS, Cookie-Parser, Compression

---

## 📁 Project Directory Structure

```text
Smart-service/
├── Backend/
│   ├── src/
│   │   ├── app.js                  # Express app initialization & security middlewares
│   │   ├── config/                 # DB, Redis, Cloudinary, Razorpay, Socket.io configs
│   │   ├── controllers/            # Auth, User, Service, Booking, Payment, Provider, Admin controllers
│   │   ├── middlewares/            # Auth JWT, Role RBAC, Helmet, Error, Rate Limiter, Multer
│   │   ├── models/                 # Mongoose Schemas (User, Service, Booking, Payment, ProviderKyc, Review, Notification)
│   │   ├── routes/                 # Express API routes
│   │   ├── services/               # Core business logic services
│   │   ├── utils/                  # ApiError, ApiResponse, AsyncHandler, Mailer helpers
│   │   └── validators/             # Request payload schemas
│   ├── .env.example                # Sample environment variables
│   ├── package.json
│   └── server.js                   # HTTP Server & Socket.io entrypoint
│
└── Frontend/
    ├── src/
    │   ├── components/             # Reusable UI components (Navbar, Footer, Modals, Cards, Loaders)
    │   ├── config/                 # Axios & Socket.io client configs
    │   ├── context/                # AuthContext, ThemeContext, SocketContext
    │   ├── hooks/                  # Custom React hooks
    │   ├── layouts/                # MainLayout, AdminLayout, DashboardLayout
    │   ├── pages/                  # Home, Auth, Services, Dashboard, Admin, Error pages
    │   ├── routes/                 # App Router & Protected Route guards
    │   ├── services/               # API service wrappers
    │   └── utils/                  # Formatting helpers & constants
    ├── index.html
    ├── package.json
    ├── tailwind.config.js / vite.config.js
    └── vercel.json                 # Frontend deployment configuration
```

---

## 🚀 Getting Started

### Prerequisites
Make sure you have the following installed on your local development machine:
- **Node.js** (v18.x or higher)
- **npm** (v9.x or higher)
- **MongoDB** (Local instance or MongoDB Atlas URI)
- **Redis** (Local instance or Redis Cloud URI)

---

### 1. Backend Setup

1. Navigate to the `Backend` directory:
   ```bash
   cd Backend
   ```

2. Install backend dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file from `.env.example`:
   ```bash
   cp .env.example .env
   ```

4. Populate your `.env` configuration file with your database URIs and API credentials (see [Environment Variables](#-environment-variables)).

5. Start the backend development server:
   ```bash
   npm run dev
   ```
   The backend API will run on `http://localhost:3000`.

---

### 2. Frontend Setup

1. Open a new terminal tab and navigate to the `Frontend` directory:
   ```bash
   cd Frontend
   ```

2. Install frontend dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in `Frontend/`:
   ```env
   VITE_API_BASE_URL=http://localhost:3000/api
   VITE_SOCKET_URL=http://localhost:3000
   VITE_RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxxxxx
   ```

4. Start the Vite development server:
   ```bash
   npm run dev
   ```
   Open your browser at `http://localhost:5173`.

---

## 🔑 Environment Variables

### Backend (`Backend/.env`)

| Variable | Description | Default / Example |
| :--- | :--- | :--- |
| `PORT` | Port number for Express server | `3000` |
| `NODE_ENV` | Environment mode (`development` / `production`) | `development` |
| `FRONTEND_URL` | Allowed CORS origin URL | `http://localhost:5173` |
| `MONGO_URI` | MongoDB Connection String | `mongodb://localhost:27017/smart-service` |
| `JWT_SECRET` | Secret key for Signing Access JWTs | `min_64_characters_random_string` |
| `JWT_REFRESH_SECRET` | Secret key for Refresh Tokens | `min_64_characters_random_string` |
| `REDIS_HOST` | Redis Server Host | `localhost` |
| `REDIS_PORT` | Redis Server Port | `6379` |
| `REDIS_PASSWORD` | Redis Server Password (if any) | `""` |
| `SMTP_HOST` | SMTP Host for Email Sending | `smtp.gmail.com` |
| `SMTP_PORT` | SMTP Port | `465` |
| `Email_user` | SMTP Account Email | `your-email@gmail.com` |
| `EMAIL_PASS` | SMTP App Password | `your-app-password` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary Account Name | `your_cloud_name` |
| `CLOUDINARY_API_KEY` | Cloudinary API Key | `your_api_key` |
| `CLOUDINARY_API_SECRET` | Cloudinary API Secret | `your_api_secret` |
| `RAZORPAY_KEY_ID` | Razorpay API Key ID | `rzp_test_xxxx` |
| `RAZORPAY_KEY_SECRET` | Razorpay API Key Secret | `your_razorpay_secret` |
| `RAZORPAY_WEBHOOK_SECRET` | Razorpay Webhook Secret | `your_webhook_secret` |

---

## 🔌 API Endpoints Reference

### 🔐 Authentication (`/api/auth`)
- `POST /api/auth/register` — Register a new user (`customer` or `provider`).
- `POST /api/auth/login` — Authenticate user and issue JWT cookies/tokens.
- `POST /api/auth/refresh-token` — Refresh expired access token.
- `POST /api/auth/logout` — Revoke tokens and clear auth cookies.
- `POST /api/auth/send-otp` — Request OTP for email verification.
- `POST /api/auth/verify-otp` — Verify email via OTP code.

### 💼 Services (`/api/services`)
- `GET /api/services` — Fetch catalog of services (supports search, category filter, pagination).
- `GET /api/services/:id` — Get single service detail.
- `POST /api/services` — Create a new service (*Provider / Admin only*).
- `PUT /api/services/:id` — Update service details (*Provider / Admin only*).
- `DELETE /api/services/:id` — Delete/Deactivate service (*Admin only*).

### 📅 Bookings (`/api/bookings`)
- `POST /api/bookings` — Create a new service booking.
- `GET /api/bookings/my-bookings` — Fetch customer's booking history.
- `GET /api/bookings/provider-bookings` — Fetch provider's assigned bookings.
- `PATCH /api/bookings/:id/status` — Update booking status (`Confirmed`, `In-Progress`, `Completed`, `Cancelled`).

### 💳 Payments (`/api/payments`)
- `POST /api/payments/create-order` — Initialize Razorpay order.
- `POST /api/payments/verify` — Verify Razorpay payment signature.
- `POST /api/payments/webhook` — Razorpay event listener webhook.

### 📑 Provider & KYC (`/api/provider`)
- `POST /api/provider/kyc` — Submit multi-step KYC documents.
- `GET /api/provider/kyc/status` — Check KYC submission status.
- `GET /api/provider/dashboard` — Get provider metrics & earnings summary.

### 🛡️ Admin (`/api/admin`)
- `GET /api/admin/stats` — Fetch high-level platform statistics.
- `GET /api/admin/kyc/pending` — List pending provider KYC submissions.
- `PATCH /api/admin/kyc/:id/verify` — Approve or reject provider KYC.
- `GET /api/admin/users` — Manage platform users and providers.

---

## 🌐 Deployment

The Smart Service frontend is deployed live on Vercel:

- **Live Application URL**: [https://smart-service-kappa.vercel.app/](https://smart-service-kappa.vercel.app/)
- **Hosting Platform**: Vercel (Vite SPA Routing with `vercel.json` rewrite configuration)

---

## 🛡 Security & Production Readiness

- **Security Headers**: Managed by `Helmet` with custom Content Security Policy (CSP).
- **Sanitization**: `express-mongo-sanitize` strips out `$` and `.` to prevent NoSQL Injection attacks.
- **Rate Limiting**: `express-rate-limit` protects against Brute-force and DDoS attacks on auth and payment routes.
- **JWT Architecture**: Short-lived Access Tokens paired with secure Refresh Tokens.
- **Input Validation**: Strict request body validation schemas powered by Zod on the frontend and schema checks on the backend.

---

## 🤝 Contributing & License

Contributions, issues, and feature requests are welcome! Feel free to check out the repository issues or open a pull request.

Distributed under the **ISC License**. Designed and developed with ❤️ for modern local service commerce.

---

<div align="center">
  <sub>Smart Service &copy; 2026. Live at <a href="https://smart-service-kappa.vercel.app/">smart-service-kappa.vercel.app</a></sub>
</div>
