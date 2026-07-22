import axiosInstance from '../config/axiosConfig';

export const authService = {
  register: async (name, email, password) => {
    const response = await axiosInstance.post('/auth/register', {
      name,
      email,
      password,
    });
    return response.data;
  },

  registerProvider: async (name, email, password, phone) => {
    const response = await axiosInstance.post('/auth/register-provider', {
      name,
      email,
      password,
      phone,
    });
    return response.data;
  },

  registerWithOtp: async (email, otp, name, password) => {
    const response = await axiosInstance.post('/auth/register-with-otp', {
      email,
      otp,
      name,
      password,
    });
    return response.data;
  },

  registerProviderWithOtp: async (email, otp, name, password, phone) => {
    const response = await axiosInstance.post('/auth/register-provider-with-otp', {
      email,
      otp,
      name,
      password,
      phone,
    });
    return response.data;
  },

  login: async (email, password) => {
    const response = await axiosInstance.post('/auth/login', {
      email,
      password,
    });
    return response.data;
  },

  loginWithOtp: async (email, otp) => {
    const response = await axiosInstance.post('/auth/login-with-otp', {
      email,
      otp,
    });
    return response.data;
  },

  loginWithGoogle: async (googleToken, email, name, googleId) => {
    const response = await axiosInstance.post('/auth/login-with-google', {
      googleToken,
      email,
      name,
      googleId,
    });
    return response.data;
  },

  sendOTP: async (email, type = 'registration') => {
    // type: 'registration' | 'login'
    const response = await axiosInstance.post('/auth/send-otp', { email, type });
    return response.data;
  },

  getCurrentUser: async () => {
    const response = await axiosInstance.get('/auth/me');
    return response.data;
  },

  logout: async () => {
    const response = await axiosInstance.post('/auth/logout');
    return response.data;
  },

  forgotPassword: async (email) => {
    const response = await axiosInstance.post('/auth/forgot-password', { email });
    return response.data;
  },

  resetPassword: async (token, email, newPassword) => {
    const response = await axiosInstance.post('/auth/reset-password', {
      token,
      email,
      newPassword,
    });
    return response.data;
  },

  changePassword: async (currentPassword, newPassword) => {
    const response = await axiosInstance.put('/auth/change-password', {
      currentPassword,
      newPassword,
    });
    return response.data;
  },
};
