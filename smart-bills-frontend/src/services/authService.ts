import api, { handleApiResponse, handleApiError } from './api';
import type { LoginDto, SignUpDto, User, ApiResponse, BackendLoginResponse } from '../types';
import { AxiosError } from 'axios';
import { TokenManager } from '../utils/tokenManager';
import { DemoService } from './demoService';
import { API_ENDPOINTS } from '../constants';

// Authentication API endpoints
export const authService = {
  // Login user
  login: async (credentials: LoginDto): Promise<ApiResponse<{ user: User; token: string }>> => {
    // Check if demo credentials are being used
    if (DemoService.isDemoCredentials(credentials.username, credentials.password)) {
      const demoResponse = await DemoService.simulateDemoLogin();

      if (demoResponse.success && demoResponse.data) {
        // Store demo token and user data with longer expiration (24 hours)
        TokenManager.setToken(demoResponse.data.token, 24 * 60 * 60 * 1000);
        localStorage.setItem('user', JSON.stringify(demoResponse.data.user));

        // Initialize demo data
        DemoService.initializeDemoData();
      }

      return demoResponse;
    }

    try {
      const response = await api.post(API_ENDPOINTS.AUTH.LOGIN, credentials);
      const data = handleApiResponse(response) as BackendLoginResponse;

      // Check if response has the expected structure
      if (!data) {
        console.error('No data in response');
        return {
          success: false,
          error: 'Invalid response from server',
        };
      }

      // Extract token and user from the backend response structure: { Jwt, message, user, status }
      const token = data.Jwt;
      const user = data.user;
      const message = data.message;

      if (!token) {
        return {
          success: false,
          error: 'No authentication token received from server',
        };
      }

      if (!user) {
        return {
          success: false,
          error: 'No user information received from server',
        };
      }

      // Store token and user data
      TokenManager.setToken(token);
      localStorage.setItem('user', JSON.stringify(user));

      return {
        success: true,
        data: { token, user },
        message: message || 'Login successful',
      };
    } catch (error) {
      console.error('Real API login failed:', error);
      const apiError = handleApiError(error as AxiosError);
      console.error('Processed error:', apiError);
      return apiError;
    }
  },

  // Register new user
  register: async (userData: SignUpDto): Promise<ApiResponse<User>> => {
    try {
      const response = await api.post(API_ENDPOINTS.AUTH.REGISTER, userData);
      const data = handleApiResponse(response);

      return {
        success: true,
        data,
        message: 'Registration successful',
      };
    } catch (error) {
      return handleApiError(error as AxiosError);
    }
  },

  // Forgot password
  forgotPassword: async (email: string): Promise<ApiResponse<null>> => {
    try {
      console.log('Sending forgot password request:', {
        endpoint: API_ENDPOINTS.AUTH.FORGOT_PASSWORD,
        email: email,
        queryParams: { email }
      });

      // Send email as query parameter instead of request body
      const response = await api.post(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, null, {
        params: { email }
      });
      console.log('Forgot password response:', response);

      return {
        success: true,
        data: null,
        message: 'Password reset email sent',
      };
    } catch (error) {
      console.error('Forgot password error:', error);
      return handleApiError(error as AxiosError);
    }
  },

  // Reset password
  resetPassword: async (token: string, newPassword: string): Promise<ApiResponse<null>> => {
    try {
      // Token is part of the URL path, newPassword is a query parameter
      const endpoint = `${API_ENDPOINTS.AUTH.RESET_PASSWORD}/${token}`;

      console.log('Sending reset password request:', {
        endpoint: endpoint,
        queryParams: { newPassword }
      });

      // Send newPassword as query parameter, token is in the URL path
      await api.post(endpoint, null, {
        params: {
          newPassword
        }
      });

      return {
        success: true,
        data: null,
        message: 'Password reset successful',
      };
    } catch (error) {
      console.error('Reset password error:', error);
      return handleApiError(error as AxiosError);
    }
  },

  // Logout user
  logout: (): void => {
    // Clear demo data if in demo mode
    if (DemoService.isDemoMode()) {
      DemoService.clearDemoData();
    }

    TokenManager.clearToken();
    localStorage.removeItem('user');
  },

  // Get current user from localStorage
  getCurrentUser: (): User | null => {
    try {
      const userStr = localStorage.getItem('user');
      return userStr ? JSON.parse(userStr) : null;
    } catch {
      return null;
    }
  },

  // Check if user is authenticated
  isAuthenticated: (): boolean => {
    const token = TokenManager.getToken();
    const user = localStorage.getItem('user');
    const isAuth = !!(token && user);
    console.log('isAuthenticated check:', { token: !!token, user: !!user, isAuth });
    return isAuth;
  },
};