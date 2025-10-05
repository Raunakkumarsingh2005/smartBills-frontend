import api, { handleApiResponse, handleApiError } from './api';
import type { Category, ApiResponse } from '../types';
import { AxiosError } from 'axios';
import { DemoService } from './demoService';

// Category management API endpoints
export const categoryService = {
  // Get all categories for the authenticated user
  getAllCategories: async (): Promise<ApiResponse<Category[]>> => {
    // Return demo data if in demo mode
    if (DemoService.isDemoMode()) {
      await new Promise(resolve => setTimeout(resolve, 200)); // Simulate API delay
      return {
        success: true,
        data: DemoService.getStoredDemoCategories(),
      };
    }

    try {
      const response = await api.get('/category');
      const data = handleApiResponse(response);
      
      return {
        success: true,
        data,
      };
    } catch (error) {
      return handleApiError(error as AxiosError);
    }
  },

  // Create a new category
  createCategory: async (categoryData: Omit<Category, 'id'>): Promise<ApiResponse<Category>> => {
    console.log('Creating category with data:', categoryData);
    
    // Handle demo mode
    if (DemoService.isDemoMode()) {
      const demoResponse = await DemoService.simulateCategoryCreate(categoryData.categoryName);
      
      if (demoResponse.success && demoResponse.data) {
        // Add to stored demo categories
        const currentCategories = DemoService.getStoredDemoCategories();
        const updatedCategories = [...currentCategories, demoResponse.data];
        DemoService.updateStoredDemoCategories(updatedCategories);
      }
      
      return demoResponse;
    }

    try {
      console.log('Sending category creation request to backend:', categoryData);
      const response = await api.post('/category', categoryData);
      console.log('Backend response for category creation:', response);
      
      const data = handleApiResponse(response);
      console.log('Processed category creation response:', data);
      
      return {
        success: true,
        data,
        message: 'Category created successfully',
      };
    } catch (error) {
      console.error('Category creation failed:', error);
      return handleApiError(error as AxiosError);
    }
  },

  // Update an existing category
  updateCategory: async (id: number, categoryData: Omit<Category, 'id'>): Promise<ApiResponse<Category>> => {
    try {
      const response = await api.put(`/category/${id}`, categoryData);
      const data = handleApiResponse(response);
      
      return {
        success: true,
        data,
        message: 'Category updated successfully',
      };
    } catch (error) {
      return handleApiError(error as AxiosError);
    }
  },

  // Delete a category by ID
  deleteCategory: async (id: number): Promise<ApiResponse<null>> => {
    try {
      await api.delete(`/category/${id}`);
      
      return {
        success: true,
        data: null,
        message: 'Category deleted successfully',
      };
    } catch (error) {
      return handleApiError(error as AxiosError);
    }
  },
};