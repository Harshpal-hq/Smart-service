import axiosInstance from '../config/axiosConfig';

export const reviewService = {
  addReview: async (reviewData) => {
    // reviewData: { serviceId, bookingId, rating, comment }
    const response = await axiosInstance.post('/reviews', reviewData);
    return response.data;
  },

  getReviews: async (serviceId, params = {}) => {
    // params: { page, limit }
    const response = await axiosInstance.get(`/reviews/${serviceId}`, { params });
    return response.data;
  },

  replyToReview: async (reviewId, text) => {
    // PUT /reviews/:id/reply
    const response = await axiosInstance.put(`/reviews/${reviewId}/reply`, { text });
    return response.data;
  },

  updateReview: async (reviewId, reviewData) => {
    const response = await axiosInstance.patch(`/reviews/${reviewId}`, reviewData);
    return response.data;
  },

  deleteReview: async (reviewId) => {
    const response = await axiosInstance.delete(`/reviews/${reviewId}`);
    return response.data;
  },
};
