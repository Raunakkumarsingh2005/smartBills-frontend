import axios, { type AxiosInstance, type AxiosResponse, AxiosError, type AxiosRequestConfig } from 'axios';
import type { ApiResponse } from '../types';
import { TokenManager } from '../utils/tokenManager';

// API Configuration
const API_CONFIG = {
  timeout: 15000, // 15 seconds
  retryAttempts: 3,
  retryDelay: 1000, // 1 second
};

// Create base axios instance
const api: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api',
  timeout: API_CONFIG.timeout,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Retry logic for failed requests
const retryRequest = async (
  config: AxiosRequestConfig,
  attempt: number = 1
): Promise<AxiosResponse> => {
  try {
    return await api.request(config);
  } catch (error) {
    const axiosError = error as AxiosError;
    
    // Don't retry on 4xx errors (client errors) or if max attempts reached
    if (
      attempt >= API_CONFIG.retryAttempts ||
      (axiosError.response && axiosError.response.status >= 400 && axiosError.response.status < 500)
    ) {
      throw error;
    }
    
    // Wait before retrying
    await new Promise(resolve => setTimeout(resolve, API_CONFIG.retryDelay * attempt));
    
    console.log(`Retrying request (attempt ${attempt + 1}/${API_CONFIG.retryAttempts})`);
    return retryRequest(config, attempt + 1);
  }
};

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = TokenManager.getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  (error: AxiosError) => {
    // Handle 401 unauthorized - redirect to login
    if (error.response?.status === 401) {
      TokenManager.clearToken();
      window.location.href = '/login';
    }
    
    // Handle network errors
    if (!error.response) {
      console.error('Network error:', error.message);
    }
    
    return Promise.reject(error);
  }
);

// Enhanced API instance with retry logic
const apiWithRetry = {
  get: (url: string, config?: AxiosRequestConfig) => 
    retryRequest({ ...config, method: 'GET', url }),
  post: (url: string, data?: any, config?: AxiosRequestConfig) => 
    retryRequest({ ...config, method: 'POST', url, data }),
  put: (url: string, data?: any, config?: AxiosRequestConfig) => 
    retryRequest({ ...config, method: 'PUT', url, data }),
  delete: (url: string, config?: AxiosRequestConfig) => 
    retryRequest({ ...config, method: 'DELETE', url }),
  patch: (url: string, data?: any, config?: AxiosRequestConfig) => 
    retryRequest({ ...config, method: 'PATCH', url, data }),
};

export default apiWithRetry;
export { api as baseApi };

// Generic API response handler
export const handleApiResponse = <T>(response: AxiosResponse<T>): T => {
  return response.data;
};

// Generic API error handler
export const handleApiError = <T = any>(error: AxiosError): ApiResponse<T> => {
  if (error.response?.data) {
    // Server responded with error
    const errorData = error.response.data as any;
    return {
      success: false,
      error: errorData.message || errorData.error || 'An error occurred',
    } as ApiResponse<T>;
  } else if (error.request) {
    // Network error
    return {
      success: false,
      error: 'Network error. Please check your connection.',
    } as ApiResponse<T>;
  } else {
    // Other error
    return {
      success: false,
      error: error.message || 'An unexpected error occurred',
    } as ApiResponse<T>;
  }
};