import axiosInstance from '../config/axiosConfig';

export const userService = {
  getProfile: async () => {
    const response = await axiosInstance.get('/users/profile');
    return response.data;
  },

  updateProfile: async (profileData) => {
    // profileData: { name, phone, address: { street, city, state, pincode } }
    const response = await axiosInstance.patch('/users/profile', profileData);
    return response.data;
  },

  uploadProfileImage: async (imageFile) => {
    const formData = new FormData();
    formData.append('profileImage', imageFile);

    const response = await axiosInstance.put('/users/profile-image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
};
