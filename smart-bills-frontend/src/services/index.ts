// Export all services for easy importing
export { authService } from './authService';
export { billService } from './billService';
export { categoryService } from './categoryService';
export { DemoService } from './demoService';
export { default as api, handleApiResponse, handleApiError } from './api';

// Re-export types for convenience
export type { ApiResponse } from '../types';