import api, { handleApiResponse, handleApiError } from './api';
import type { Bill, BillUploadDto, ApiResponse } from '../types';
import { AxiosError } from 'axios';
import axios from 'axios';
import { TokenManager } from '../utils/tokenManager';
import { DemoService } from './demoService';

// Bill management API endpoints
export const billService = {
  // Get all bills for the authenticated user
  getAllBills: async (): Promise<ApiResponse<Bill[]>> => {
    // Return demo data if in demo mode
    if (DemoService.isDemoMode()) {
      await new Promise(resolve => setTimeout(resolve, 300)); // Simulate API delay
      return {
        success: true,
        data: DemoService.getStoredDemoBills(),
      };
    }

    try {
      const response = await api.get('/bill');
      const data = handleApiResponse(response);
      
      return {
        success: true,
        data,
      };
    } catch (error) {
      return handleApiError(error as AxiosError);
    }
  },

  // Upload a new bill with file and metadata
  uploadBill: async (file: File, metadata: BillUploadDto): Promise<ApiResponse<Bill>> => {
    // Handle demo mode
    if (DemoService.isDemoMode()) {
      const demoResponse = await DemoService.simulateBillUpload(file, metadata);
      
      if (demoResponse.success && demoResponse.data) {
        // Add to stored demo bills
        const currentBills = DemoService.getStoredDemoBills();
        const updatedBills = [...currentBills, demoResponse.data];
        DemoService.updateStoredDemoBills(updatedBills);
      }
      
      return demoResponse;
    }

    try {
      const formData = new FormData();
      formData.append('file', file);
      
      // Create metadata object and append as JSON blob with correct content type
      const metadataObj = {
        title: metadata.title,
        category: metadata.category,
        ...(metadata.duedate && { duedate: metadata.duedate })
      };
      
      const metadataBlob = new Blob([JSON.stringify(metadataObj)], {
        type: 'application/json'
      });
      
      formData.append('metadata', metadataBlob);

      // Create a fresh axios instance for multipart upload
      const uploadApi = axios.create({
        baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api',
        timeout: 15000,
      });
      
      // Add auth token
      const token = TokenManager.getToken();
      const headers: any = {};
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
      
      const response = await uploadApi.post('/bill/upload', formData, { headers });
      
      const data = handleApiResponse(response);
      
      return {
        success: true,
        data,
        message: 'Bill uploaded successfully',
      };
    } catch (error) {
      return handleApiError(error as AxiosError);
    }
  },

  // Preview a bill by ID
  previewBill: async (id: number): Promise<ApiResponse<any>> => {
    // Handle demo mode
    if (DemoService.isDemoMode()) {
      return await DemoService.simulateBillPreview(id);
    }

    try {
      const response = await api.get(`/bill/preview/${id}`, {
        responseType: 'blob',
      });
      
      const data = handleApiResponse(response);
      
      return {
        success: true,
        data,
      };
    } catch (error) {
      return handleApiError(error as AxiosError);
    }
  },

  // Download a bill by ID
  downloadBill: async (id: number): Promise<ApiResponse<Blob>> => {
    // Handle demo mode
    if (DemoService.isDemoMode()) {
      return await DemoService.simulateBillDownload(id);
    }

    try {
      const response = await api.get(`/bill/download/${id}`, {
        responseType: 'blob',
      });
      
      const data = handleApiResponse(response);
      
      return {
        success: true,
        data,
      };
    } catch (error) {
      return handleApiError(error as AxiosError);
    }
  },

  // Delete a bill by ID
  deleteBill: async (id: number): Promise<ApiResponse<null>> => {
    // Handle demo mode
    if (DemoService.isDemoMode()) {
      const demoResponse = await DemoService.simulateBillDelete(id);
      
      if (demoResponse.success) {
        // Remove from stored demo bills
        const currentBills = DemoService.getStoredDemoBills();
        const updatedBills = currentBills.filter(bill => bill.id !== id);
        DemoService.updateStoredDemoBills(updatedBills);
      }
      
      return demoResponse;
    }

    try {
      await api.delete(`/bill?id=${id}`);
      
      return {
        success: true,
        data: null,
        message: 'Bill deleted successfully',
      };
    } catch (error) {
      return handleApiError(error as AxiosError);
    }
  },

  // Search bills by query string
  searchBills: async (query: string): Promise<ApiResponse<Bill[]>> => {
    // Handle demo mode
    if (DemoService.isDemoMode()) {
      await new Promise(resolve => setTimeout(resolve, 200)); // Simulate API delay
      return {
        success: true,
        data: DemoService.searchDemoBills(query),
      };
    }

    try {
      const response = await api.get('/bill/search', {
        params: { title: query },
      });
      
      const data = handleApiResponse(response);
      
      return {
        success: true,
        data,
      };
    } catch (error) {
      return handleApiError(error as AxiosError);
    }
  },

  // Helper function to get file extension from MIME type
  getFileExtensionFromMimeType: (mimeType: string): string => {
    const mimeToExt: { [key: string]: string } = {
      'application/pdf': '.pdf',
      'image/jpeg': '.jpg',
      'image/jpg': '.jpg',
      'image/png': '.png',
      'image/gif': '.gif',
      'image/webp': '.webp',
      'image/bmp': '.bmp',
      'image/tiff': '.tiff',
      'image/svg+xml': '.svg',
      'text/plain': '.txt',
      'text/csv': '.csv',
      'application/msword': '.doc',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
      'application/vnd.ms-excel': '.xls',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': '.xlsx',
      'application/zip': '.zip',
      'application/x-zip-compressed': '.zip',
    };
    return mimeToExt[mimeType.toLowerCase()] || '.pdf';
  },

  // Helper function to trigger file download
  triggerFileDownload: (blob: Blob, filename: string): void => {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  },
};