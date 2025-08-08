import axios, { AxiosInstance, InternalAxiosRequestConfig, AxiosResponse } from 'axios';
import { API_BASE_URL, STORAGE_KEYS } from '@/constants';

// Create axios instance
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // Increased timeout for file uploads
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for authentication
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
    console.log('API Client: Request to:', config.url);
    console.log('API Client: Full URL:', (config.baseURL || '') + (config.url || ''));
    console.log('API Client: Token found:', !!token);
    console.log('API Client: Method:', config.method);
    console.log('API Client: Headers:', config.headers);
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('API Client: Authorization header set');
    } else {
      console.log('API Client: No token found or no headers');
    }
    return config;
  },
  (error) => {
    console.error('API Client: Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    console.log('API Client: Response received:', response.status, response.config.url);
    return response;
  },
  (error) => {
    console.error('API Client: Response error:', error);
    console.error('API Client: Error config:', error.config);
    console.error('API Client: Error response:', error.response);
    
    const { response } = error;

    // Handle authentication errors
    if (response?.status === 401) {
      localStorage.removeItem(STORAGE_KEYS.TOKEN);
      localStorage.removeItem(STORAGE_KEYS.USER);
      window.location.href = '/login';
      return Promise.reject(new Error('Authentication failed'));
    }

    // Handle forbidden errors
    if (response?.status === 403) {
      return Promise.reject(new Error('Access denied'));
    }

    // Handle validation errors
    if (response?.status === 422) {
      return Promise.reject(new Error(response.data?.message || 'Validation failed'));
    }

    // Handle server errors
    if (response?.status >= 500) {
      return Promise.reject(new Error('Server error. Please try again later.'));
    }

    // Handle network errors
    if (!response) {
      return Promise.reject(new Error('Network error. Please check your connection.'));
    }

    return Promise.reject(error);
  }
);

// File upload helper
export const uploadFiles = async (url: string, files: File[], additionalData?: Record<string, any>) => {
  const formData = new FormData();

  files.forEach(file => {
    formData.append('photos', file);
  });

  if (additionalData) {
    Object.entries(additionalData).forEach(([key, value]) => {
      formData.append(key, value);
    });
  }

  const response = await apiClient.post(url, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return response.data;
};

// Document upload helper
export const uploadDocument = async (file: File, vehicleId: string, type: string, notes?: string) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('vehicle_id', vehicleId);
  formData.append('type', type);

  if (notes) {
    formData.append('notes', notes);
  }

  const response = await apiClient.post('/api/v1/documents/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return response.data;
};

export default apiClient; 