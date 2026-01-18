import axios, { AxiosInstance, AxiosError } from 'axios';
import { toast } from 'react-hot-toast';

const API_URL = process.env.REACT_APP_API_URL || '/api';

// Create axios instance
const api: AxiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - handle errors
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<any>) => {
    const message = error.response?.data?.error || 'Wystąpił błąd';
    
    // Don't show toast for 401 errors (handled by auth context)
    if (error.response?.status !== 401) {
      toast.error(message);
    }
    
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: async (data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
  }) => {
    const response = await api.post('/auth/register', data);
    return response.data;
  },

  login: async (data: { email: string; password: string }) => {
    const response = await api.post('/auth/login', data);
    return response.data;
  },

  getMe: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },

  updateProfile: async (data: { firstName: string; lastName: string }) => {
    const response = await api.put('/auth/profile', data);
    return response.data;
  },

  changePassword: async (data: {
    currentPassword: string;
    newPassword: string;
  }) => {
    const response = await api.put('/auth/password', data);
    return response.data;
  },
};

// Fairytales API
export const fairytalesAPI = {
  create: async (formData: FormData) => {
    const response = await api.post('/fairytales', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  getAll: async (page = 1, limit = 10) => {
    const response = await api.get('/fairytales', {
      params: { page, limit },
    });
    return response.data;
  },

  getById: async (id: string) => {
    const response = await api.get(`/fairytales/${id}`);
    return response.data;
  },

  update: async (id: string, data: any) => {
    const response = await api.put(`/fairytales/${id}`, data);
    return response.data;
  },

  delete: async (id: string) => {
    const response = await api.delete(`/fairytales/${id}`);
    return response.data;
  },

  generateContent: async (id: string) => {
    const response = await api.post(`/fairytales/${id}/generate-content`);
    return response.data;
  },

  generateImages: async (id: string) => {
    const response = await api.post(`/fairytales/${id}/generate-images`);
    return response.data;
  },

  regenerateImage: async (id: string, pageNumber: number, newPrompt?: string) => {
    const response = await api.put(`/fairytales/${id}/images/${pageNumber}`, {
      newPrompt,
    });
    return response.data;
  },

  generatePDF: async (id: string) => {
    const response = await api.post(`/fairytales/${id}/generate-pdf`);
    return response.data;
  },

  downloadPDF: async (id: string) => {
    const response = await api.get(`/fairytales/${id}/download`, {
      responseType: 'blob',
    });
    return response.data;
  },
};

// Orders API
export const ordersAPI = {
  create: async (data: {
    fairytaleId: string;
    packageType: string;
    quantity: number;
    coverType: 'soft' | 'hard';
    shippingAddress: any;
  }) => {
    const response = await api.post('/orders', data);
    return response.data;
  },

  getAll: async (page = 1, limit = 10) => {
    const response = await api.get('/orders', {
      params: { page, limit },
    });
    return response.data;
  },

  getById: async (id: string) => {
    const response = await api.get(`/orders/${id}`);
    return response.data;
  },

  createCheckout: async (id: string) => {
    const response = await api.post(`/orders/${id}/checkout`);
    return response.data;
  },

  cancel: async (id: string) => {
    const response = await api.put(`/orders/${id}/cancel`);
    return response.data;
  },

  getStats: async () => {
    const response = await api.get('/orders/stats');
    return response.data;
  },
};

export default api;
