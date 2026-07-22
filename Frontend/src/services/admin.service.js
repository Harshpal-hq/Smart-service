import axiosInstance from '../config/axiosConfig';

export const adminService = {
  getAllUsers: async (params = {}) => {
    // params: { role, status, page, limit }
    const response = await axiosInstance.get('/admin/users', { params });
    return response.data;
  },

  updateUserRole: async (userId, role) => {
    const response = await axiosInstance.put(`/admin/users/${userId}`, { role });
    return response.data;
  },

  banUser: async (userId, reason) => {
    const response = await axiosInstance.patch(`/admin/users/${userId}/ban`, { reason });
    return response.data;
  },

  unbanUser: async (userId) => {
    const response = await axiosInstance.patch(`/admin/users/${userId}/unban`);
    return response.data;
  },

  deleteUser: async (userId) => {
    const response = await axiosInstance.delete(`/admin/users/${userId}`);
    return response.data;
  },

  getAllServices: async (params = {}) => {
    const response = await axiosInstance.get('/admin/services', { params });
    return response.data;
  },

  deleteService: async (serviceId) => {
    const response = await axiosInstance.delete(`/admin/services/${serviceId}`);
    return response.data;
  },

  getAllBookings: async (params = {}) => {
    const response = await axiosInstance.get('/admin/bookings', { params });
    return response.data;
  },

  updateBooking: async (bookingId, bookingData) => {
    const response = await axiosInstance.put(`/admin/bookings/${bookingId}`, bookingData);
    return response.data;
  },

  updateBookingStatus: async (bookingId, status) => {
    const response = await axiosInstance.patch(`/admin/bookings/${bookingId}/status`, { status });
    return response.data;
  },

  getAllProviders: async () => {
    const response = await axiosInstance.get('/admin/providers');
    return response.data;
  },

  approveKyc: async (providerId) => {
    const response = await axiosInstance.patch(`/admin/providers/${providerId}/kyc/approve`);
    return response.data;
  },

  rejectKyc: async (providerId, reason) => {
    const response = await axiosInstance.patch(`/admin/providers/${providerId}/kyc/reject`, { reason });
    return response.data;
  },

  getPendingKycList: async (params = {}) => {
    const response = await axiosInstance.get('/admin/kyc/pending', { params });
    return response.data;
  },

  approveDetailedKyc: async (kycId) => {
    const response = await axiosInstance.put(`/admin/kyc/approve/${kycId}`);
    return response.data;
  },

  rejectDetailedKyc: async (kycId, reason) => {
    const response = await axiosInstance.put(`/admin/kyc/reject/${kycId}`, { reason });
    return response.data;
  },

  getAllPayments: async (params = {}) => {
    const response = await axiosInstance.get('/admin/payments', { params });
    return response.data;
  },

  getDashboardStats: async () => {
    const response = await axiosInstance.get('/admin/dashboard');
    return response.data;
  },
};
