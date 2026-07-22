import axiosInstance from '../config/axiosConfig';

export const paymentService = {
  createPayment: async (bookingId, paymentMethod = 'razorpay') => {
    const response = await axiosInstance.post('/payments/create', {
      bookingId,
      paymentMethod,
    });
    return response.data;
  },

  processPayment: async (paymentDetails) => {
    // paymentDetails: { paymentId, orderId, razorpayPaymentId, signature }
    const response = await axiosInstance.post('/payments/process', paymentDetails);
    return response.data;
  },

  getUserPayments: async (params = {}) => {
    // params: { status, page, limit }
    const response = await axiosInstance.get('/payments', { params });
    return response.data;
  },

  getPaymentDetails: async (paymentId) => {
    const response = await axiosInstance.get(`/payments/${paymentId}`);
    return response.data;
  },

  processRefund: async (paymentId, refundAmount, reason) => {
    const response = await axiosInstance.post(`/payments/${paymentId}/refund`, {
      refundAmount,
      reason,
    });
    return response.data;
  },

  getProviderEarnings: async () => {
    const response = await axiosInstance.get('/payments/provider/earnings');
    return response.data;
  },

  getAllPayments: async (params = {}) => {
    // params: { status, startDate, endDate, page, limit }
    const response = await axiosInstance.get('/payments/admin/all-payments', { params });
    return response.data;
  },

  getPaymentStats: async () => {
    const response = await axiosInstance.get('/payments/admin/stats');
    return response.data;
  },
};
