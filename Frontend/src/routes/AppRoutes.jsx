import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { LoginPage } from '../pages/Auth/LoginPage';
import { RegisterPage } from '../pages/Auth/RegisterPage';
import { HomePage } from '../pages/Home/HomePage';
import { ServicesPage } from '../pages/Services/ServicesPage';
import { ServiceDetailsPage } from '../pages/Services/ServiceDetailsPage';
import { ProviderLandingPage } from '../pages/Home/ProviderLandingPage';
import { NotFoundPage } from '../pages/Error/NotFoundPage';
import { UnauthorizedPage } from '../pages/Error/UnauthorizedPage';
import { UserDashboardPage } from '../pages/Dashboard/UserDashboardPage';
import { UserBookingsPage } from '../pages/Dashboard/UserBookingsPage';
import { ProfilePage } from '../pages/Dashboard/ProfilePage';
import { ProviderDashboardPage } from '../pages/Dashboard/ProviderDashboardPage';
import { ProviderServicesPage } from '../pages/Dashboard/ProviderServicesPage';
import { ProviderBookingsPage } from '../pages/Dashboard/ProviderBookingsPage';
import { ProviderEarningsPage } from '../pages/Dashboard/ProviderEarningsPage';
import { ProviderKycWizard } from '../pages/Dashboard/ProviderKycWizard';
import { AdminDashboardPage } from '../pages/Admin/AdminDashboardPage';
import AdminUsersPage from '../pages/Admin/AdminUsersPage';
import AdminBookingsPage from '../pages/Admin/AdminBookingsPage';
import AdminProvidersPage from '../pages/Admin/AdminProvidersPage';
import AdminPaymentsPage from '../pages/Admin/AdminPaymentsPage';
import { AdminServicesPage } from '../pages/Admin/AdminServicesPage';
import { AdminKycPage } from '../pages/Admin/AdminKycPage';
import { ProtectedRoute } from '../components/protected/ProtectedRoute';
import { ProviderRoute } from '../components/protected/ProviderRoute';
import { AdminRoute } from '../components/protected/AdminRoute';

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/services" element={<ServicesPage />} />
      <Route path="/services/:id" element={<ServiceDetailsPage />} />
      <Route path="/become-a-partner" element={<ProviderLandingPage />} />

      {/* Protected User Routes */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <UserDashboardPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/bookings"
        element={
          <ProtectedRoute>
            <UserBookingsPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        }
      />

      {/* Provider Routes */}
      <Route
        path="/provider/dashboard"
        element={
          <ProviderRoute>
            <ProviderDashboardPage />
          </ProviderRoute>
        }
      />

      <Route
        path="/provider/services"
        element={
          <ProviderRoute>
            <ProviderServicesPage />
          </ProviderRoute>
        }
      />

      <Route
        path="/provider/bookings"
        element={
          <ProviderRoute>
            <ProviderBookingsPage />
          </ProviderRoute>
        }
      />

      <Route
        path="/provider/earnings"
        element={
          <ProviderRoute>
            <ProviderEarningsPage />
          </ProviderRoute>
        }
      />

      <Route
        path="/provider/kyc"
        element={
          <ProviderRoute>
            <ProviderKycWizard />
          </ProviderRoute>
        }
      />

      {/* Admin Routes */}
      <Route
        path="/admin/dashboard"
        element={
          <AdminRoute>
            <AdminDashboardPage />
          </AdminRoute>
        }
      />

      <Route
        path="/admin/kyc"
        element={
          <AdminRoute>
            <AdminKycPage />
          </AdminRoute>
        }
      />

      <Route
        path="/admin/users"
        element={
          <AdminRoute>
            <AdminUsersPage />
          </AdminRoute>
        }
      />

      <Route
        path="/admin/bookings"
        element={
          <AdminRoute>
            <AdminBookingsPage />
          </AdminRoute>
        }
      />

      <Route
        path="/admin/providers"
        element={
          <AdminRoute>
            <AdminProvidersPage />
          </AdminRoute>
        }
      />

      <Route
        path="/admin/payments"
        element={
          <AdminRoute>
            <AdminPaymentsPage />
          </AdminRoute>
        }
      />

      <Route
        path="/admin/services"
        element={
          <AdminRoute>
            <AdminServicesPage />
          </AdminRoute>
        }
      />

      {/* Error Routes */}
      <Route path="/unauthorized" element={<UnauthorizedPage />} />
      <Route path="/404" element={<NotFoundPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};

