import axiosInstance from '../config/axiosConfig';

export const serviceService = {
  getAllServices: async (filters = {}) => {
    const response = await axiosInstance.get('/services', { params: filters });
    return response.data;
  },

  getServiceById: async (id) => {
    const response = await axiosInstance.get(`/services/${id}`);
    return response.data;
  },

  createService: async (serviceData) => {
    const response = await axiosInstance.post('/services', serviceData);
    return response.data;
  },

  updateService: async (id, serviceData) => {
    const response = await axiosInstance.put(`/services/${id}`, serviceData);
    return response.data;
  },

  deleteService: async (id) => {
    const response = await axiosInstance.delete(`/services/${id}`);
    return response.data;
  },

  searchServices: async (query) => {
    const response = await axiosInstance.get('/services', {
      params: { search: query },
    });
    return response.data;
  },
};
