export const validators = {
  email: (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },

  password: (password) => {
    // At least 6 characters
    return password.length >= 6;
  },

  phone: (phone) => {
    const phoneRegex = /^[0-9]{10}$/;
    return phoneRegex.test(phone.replace(/[^0-9]/g, ''));
  },

  name: (name) => {
    return name.trim().length >= 2;
  },

  url: (url) => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  },

  required: (value) => {
    return value !== undefined && value !== null && value !== '';
  },
};

export const validateEmail = (email) => validators.email(email);
export const validatePassword = (password) => validators.password(password);
export const validatePhone = (phone) => validators.phone(phone);
export const validateName = (name) => validators.name(name);
