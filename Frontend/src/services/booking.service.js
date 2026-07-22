import axiosInstance from '../config/axiosConfig';

export const bookingService = {
  createBooking: async (bookingData) => {
    const response = await axiosInstance.post('/bookings', bookingData);
    return response.data;
  },

  getMyBookings: async () => {
    const response = await axiosInstance.get('/bookings/my');
    return response.data;
  },

  getProviderBookings: async () => {
    const response = await axiosInstance.get('/bookings/provider');
    return response.data;
  },

  acceptBooking: async (bookingId) => {
    const response = await axiosInstance.patch(`/bookings/${bookingId}/accept`);
    return response.data;
  },

  completeBooking: async (bookingId) => {
    const response = await axiosInstance.patch(`/bookings/${bookingId}/complete`);
    return response.data;
  },

  cancelBooking: async (bookingId, reason) => {
    const response = await axiosInstance.patch(`/bookings/${bookingId}/cancel`, { reason });
    return response.data;
  },

  getBookingById: async (bookingId) => {
    const response = await axiosInstance.get(`/bookings/${bookingId}`);
    return response.data;
  },
};
