import type { ApiResponse } from '../types';

// Error types for better error handling
export const ErrorType = {
  NETWORK_ERROR: 'NETWORK_ERROR',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  AUTHENTICATION_ERROR: 'AUTHENTICATION_ERROR',
  AUTHORIZATION_ERROR: 'AUTHORIZATION_ERROR',
  SERVER_ERROR: 'SERVER_ERROR',
  UNKNOWN_ERROR: 'UNKNOWN_ERROR',
} as const;

export type ErrorType = typeof ErrorType[keyof typeof ErrorType];

// Error classification utility
export const classifyError = (error: any): ErrorType => {
  if (!error.response) {
    return ErrorType.NETWORK_ERROR;
  }

  const status = error.response.status;
  
  switch (status) {
    case 400:
      return ErrorType.VALIDATION_ERROR;
    case 401:
      return ErrorType.AUTHENTICATION_ERROR;
    case 403:
      return ErrorType.AUTHORIZATION_ERROR;
    case 500:
    case 502:
    case 503:
    case 504:
      return ErrorType.SERVER_ERROR;
    default:
      return ErrorType.UNKNOWN_ERROR;
  }
};

// User-friendly error messages
export const getErrorMessage = (error: any): string => {
  const errorType = classifyError(error);
  
  // If server provides a specific message, use it
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  
  if (error.response?.data?.error) {
    return error.response.data.error;
  }

  // Fallback to generic messages based on error type
  switch (errorType) {
    case ErrorType.NETWORK_ERROR:
      return 'Unable to connect to the server. Please check your internet connection.';
    case ErrorType.VALIDATION_ERROR:
      return 'Please check your input and try again.';
    case ErrorType.AUTHENTICATION_ERROR:
      return 'Invalid credentials. Please check your username and password.';
    case ErrorType.AUTHORIZATION_ERROR:
      return 'You do not have permission to perform this action.';
    case ErrorType.SERVER_ERROR:
      return 'Server error. Please try again later.';
    default:
      return 'An unexpected error occurred. Please try again.';
  }
};

// Retry utility for failed requests
export const withRetry = async <T>(
  operation: () => Promise<T>,
  maxRetries: number = 3,
  delay: number = 1000
): Promise<T> => {
  let lastError: any;
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      
      // Don't retry on authentication or validation errors
      const errorType = classifyError(error);
      if (errorType === ErrorType.AUTHENTICATION_ERROR || 
          errorType === ErrorType.VALIDATION_ERROR ||
          errorType === ErrorType.AUTHORIZATION_ERROR) {
        throw error;
      }
      
      // Don't retry on the last attempt
      if (attempt === maxRetries) {
        break;
      }
      
      // Wait before retrying
      await new Promise(resolve => setTimeout(resolve, delay * attempt));
    }
  }
  
  throw lastError;
};

// Toast notification helper (to be used with a toast library)
export interface ToastOptions {
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
  duration?: number;
}

export const createToastFromApiResponse = <T>(
  response: ApiResponse<T>
): ToastOptions => {
  if (response.success) {
    return {
      type: 'success',
      title: 'Success',
      message: response.message || 'Operation completed successfully',
      duration: 3000,
    };
  } else {
    return {
      type: 'error',
      title: 'Error',
      message: response.error || 'An error occurred',
      duration: 5000,
    };
  }
};

// Form validation error helper
export const extractValidationErrors = (error: any): Record<string, string> => {
  const errors: Record<string, string> = {};
  
  if (error.response?.data?.validationErrors) {
    // Handle structured validation errors from backend
    const validationErrors = error.response.data.validationErrors;
    Object.keys(validationErrors).forEach(field => {
      errors[field] = validationErrors[field];
    });
  } else if (error.response?.data?.message) {
    // Handle general error message
    errors.general = error.response.data.message;
  } else {
    errors.general = getErrorMessage(error);
  }
  
  return errors;
};