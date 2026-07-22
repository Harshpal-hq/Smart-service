import axiosInstance from '../config/axiosConfig';

export const notificationService = {
  getNotifications: async (params = {}) => {
    // params: { unreadOnly, type, page, limit }
    const response = await axiosInstance.get('/notifications', { params });
    return response.data;
  },

  getUnreadCount: async () => {
    const response = await axiosInstance.get('/notifications/unread-count');
    return response.data;
  },

  markAllAsRead: async () => {
    const response = await axiosInstance.patch('/notifications/read-all');
    return response.data;
  },

  markAsRead: async (id) => {
    const response = await axiosInstance.patch(`/notifications/${id}/read`);
    return response.data;
  },

  deleteNotification: async (id) => {
    const response = await axiosInstance.delete(`/notifications/${id}`);
    return response.data;
  },

  clearAll: async () => {
    const response = await axiosInstance.delete('/notifications');
    return response.data;
  },
};
