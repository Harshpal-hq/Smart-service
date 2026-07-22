import api from '../config/axiosConfig';
import { authService } from './auth.service';
import { bookingService } from './booking.service';
import { providerService } from './provider.service';
import { adminService } from './admin.service';
import { paymentService } from './payment.service';
import { reviewService } from './review.service';
import { serviceService } from './service.service';
import { notificationService } from './notification.service';
import { userService } from './user.service';

const TOKEN_KEY = 'token';
const USER_KEY = 'user';
export const AUTH_CHANGE_EVENT = 'smart-service-auth-change';

const sanitizeUser = (user) => {
  if (!user || typeof user !== 'object') {
    return null;
  }
  const { password: _password, ...safeUser } = user;
  return safeUser;
};

export const readTokenFromCookie = () => {
  if (typeof document === 'undefined') {
    return '';
  }
  const tokenCookie = document.cookie
    .split('; ')
    .find((cookiePart) => cookiePart.startsWith('token='));

  if (!tokenCookie) {
    return '';
  }
  return decodeURIComponent(tokenCookie.split('=')[1] || '');
};

export const getStoredToken = () => localStorage.getItem(TOKEN_KEY) || '';

export const getStoredUser = () => {
  const user = localStorage.getItem(USER_KEY);
  if (!user) {
    return null;
  }
  try {
    return JSON.parse(user);
  } catch {
    localStorage.removeItem(USER_KEY);
    return null;
  }
};

export const getAuthSnapshot = () => ({
  token: getStoredToken() || readTokenFromCookie(),
  user: getStoredUser(),
});

export const syncTokenFromCookie = () => {
  const token = readTokenFromCookie();
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  }
  return token;
};

export const setStoredAuth = ({ token, user }) => {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  }
  if (user) {
    localStorage.setItem(USER_KEY, JSON.stringify(sanitizeUser(user)));
  }
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
};

export const clearStoredAuth = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
};

// ── Auth Service Methods ──
export const registerUser = (payload) => authService.register(payload.name, payload.email, payload.password);
export const loginUser = (payload) => authService.login(payload.email, payload.password);
export const logoutUser = () => authService.logout();
export const sendOTP = (payload) => authService.sendOTP(payload.email, payload.type);
export const verifyOTPAndLogin = (payload) => authService.loginWithOtp(payload.email, payload.otp);
export const getCurrentAuthUser = () => authService.getCurrentUser();

// ── User Service Methods ──
export const fetchCurrentUser = () => userService.getProfile();
export const updateProfile = (payload) => userService.updateProfile(payload);
export const uploadProfileImage = (file) => userService.uploadProfileImage(file);

// ── Service Methods ──
export const fetchServices = (query = '') => {
  // Convert query string to filters if needed, or query directly
  return api.get(`/services${query}`).then((res) => res.data);
};
export const fetchServiceDetails = (serviceId) => serviceService.getServiceById(serviceId);
export const createService = (payload) => serviceService.createService(payload);

// ── Booking Methods ──
export const createBooking = (payload) => bookingService.createBooking(payload);
export const fetchMyBookings = () => bookingService.getMyBookings();
export const fetchProviderBookings = () => bookingService.getProviderBookings();
export const acceptBooking = (bookingId) => bookingService.acceptBooking(bookingId);
export const completeBooking = (bookingId) => bookingService.completeBooking(bookingId);
export const cancelBooking = (bookingId, reason) => bookingService.cancelBooking(bookingId, reason);

// ── Review Methods ──
export const addReview = (payload) => reviewService.addReview(payload);
export const fetchReviews = (serviceId) => reviewService.getReviews(serviceId);
export const replyToReview = (reviewId, text) => reviewService.replyToReview(reviewId, text);

// ── Notification Methods ──
export const fetchNotifications = (params) => notificationService.getNotifications(params);
export const fetchUnreadNotificationCount = () => notificationService.getUnreadCount();
export const markNotificationsAsRead = () => notificationService.markAllAsRead();
export const markNotificationRead = (id) => notificationService.markAsRead(id);
export const deleteNotification = (id) => notificationService.deleteNotification(id);
export const clearAllNotifications = () => notificationService.clearAll();

// ── Admin Service Methods ──
export const fetchAdminUsers = (params) => adminService.getAllUsers(params);
export const deleteAdminUser = (userId) => adminService.deleteUser(userId);
export const updateAdminUser = (userId, payload) => adminService.updateUserRole(userId, payload.role);
export const banAdminUser = (userId, reason) => adminService.banUser(userId, reason);
export const unbanAdminUser = (userId) => adminService.unbanUser(userId);

export const fetchAdminServices = (params) => adminService.getAllServices(params);
export const deleteAdminService = (serviceId) => adminService.deleteService(serviceId);

export const fetchAdminBookings = (params) => adminService.getAllBookings(params);
export const updateAdminBooking = (bookingId, payload) => adminService.updateBooking(bookingId, payload);
export const updateBookingStatus = (bookingId, status) => adminService.updateBookingStatus(bookingId, status);

export const fetchAdminDashboard = () => adminService.getDashboardStats();

export const approveProviderKyc = (userId) => adminService.approveKyc(userId);
export const rejectProviderKyc = (userId, reason) => adminService.rejectKyc(userId, reason);
export const fetchAdminProviders = (params) => adminService.getAllProviders(params);

export const fetchPendingKycList = (params) => adminService.getPendingKycList(params);
export const approveDetailedKyc = (kycId) => adminService.approveDetailedKyc(kycId);
export const rejectDetailedKyc = (kycId, reason) => adminService.rejectDetailedKyc(kycId, reason);

export const fetchAdminPayments = (params) => adminService.getAllPayments(params);
export const fetchPaymentDetails = (paymentId) => paymentService.getPaymentDetails(paymentId);

export default api;
