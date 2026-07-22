import axiosInstance from '../config/axiosConfig';

export const providerService = {
  getKycStatus: async () => {
    const response = await axiosInstance.get('/provider/kyc-status');
    return response.data;
  },

  submitKyc: async (formData) => {
    // formData should be a FormData object containing businessName, gstNumber, panNumber, and documents file list
    const response = await axiosInstance.post('/provider/submit-kyc', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  getDetailedKyc: async () => {
    const response = await axiosInstance.get('/provider/kyc');
    return response.data;
  },

  saveKycDraft: async (kycData) => {
    const response = await axiosInstance.put('/provider/kyc', kycData);
    return response.data;
  },

  submitDetailedKyc: async (kycData) => {
    const response = await axiosInstance.post('/provider/kyc', kycData);
    return response.data;
  },

  uploadKycFile: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await axiosInstance.post('/provider/kyc/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  getProviderServices: async (params = {}) => {
    const response = await axiosInstance.get('/provider/services', { params });
    return response.data;
  },

  getProviderBookings: async (params = {}) => {
    const response = await axiosInstance.get('/provider/bookings', { params });
    return response.data;
  },

  getProviderEarnings: async (params = {}) => {
    // params: { startDate, endDate }
    const response = await axiosInstance.get('/provider/earnings', { params });
    return response.data;
  },

  getProviderAnalytics: async (params = {}) => {
    // params: { period } (day | week | month | year)
    const response = await axiosInstance.get('/provider/analytics', { params });
    return response.data;
  },
};
