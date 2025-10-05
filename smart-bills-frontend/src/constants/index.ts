// API Configuration
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';
export const APP_NAME = import.meta.env.VITE_APP_NAME || 'Smart Bills';
export const APP_VERSION = import.meta.env.VITE_APP_VERSION || '1.0.0';
export const ENABLE_DEMO = import.meta.env.VITE_ENABLE_DEMO === 'true';

// API Endpoints
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password',
  },
  BILLS: {
    GET_ALL: '/bill',
    UPLOAD: '/bill/upload',
    PREVIEW: '/bill/preview',
    DOWNLOAD: '/bill/download',
    DELETE: '/bill',
    SEARCH: '/bill/search',
  },
  CATEGORIES: {
    GET_ALL: '/category',
    CREATE: '/category',
  },
} as const;

// File Upload Configuration
export const FILE_UPLOAD = {
  MAX_SIZE: 10 * 1024 * 1024, // 10MB
  ACCEPTED_TYPES: [
    'application/pdf',
    'image/jpeg',
    'image/png',
    'image/jpg',
  ],
} as const;

// Demo Credentials
export const DEMO_CREDENTIALS = {
  USERNAME: 'demo_user',
  PASSWORD: 'Demo123!',
  EMAIL: 'demo@smartbills.com',
} as const;

// Sample Categories for Demo
export const SAMPLE_CATEGORIES = [
  { id: 1, categoryName: 'Utilities' },
  { id: 2, categoryName: 'Insurance' },
  { id: 3, categoryName: 'Medical' },
  { id: 4, categoryName: 'Rent/Mortgage' },
  { id: 5, categoryName: 'Internet/Phone' },
  { id: 6, categoryName: 'Credit Card' },
  { id: 7, categoryName: 'Subscription' },
  { id: 8, categoryName: 'Tax' },
] as const;

// Sample Bills for Demo
export const SAMPLE_BILLS = [
  {
    id: 1,
    title: 'Electric Bill - January 2024',
    category: 'Utilities',
    duedate: '2024-02-15',
    uploadDate: '2024-01-20T10:30:00Z',
    createdOn: '2024-01-20T10:30:00Z',
    fileSize: 245760,
    fileType: 'application/pdf',
  },
  {
    id: 2,
    title: 'Health Insurance Premium',
    category: 'Insurance',
    duedate: '2024-02-01',
    uploadDate: '2024-01-15T14:22:00Z',
    createdOn: '2024-01-15T14:22:00Z',
    fileSize: 189440,
    fileType: 'application/pdf',
  },
  {
    id: 3,
    title: 'Doctor Visit Receipt',
    category: 'Medical',
    uploadDate: '2024-01-18T09:15:00Z',
    createdOn: '2024-01-18T09:15:00Z',
    fileSize: 156672,
    fileType: 'image/jpeg',
  },
  {
    id: 4,
    title: 'Monthly Rent Payment',
    category: 'Rent/Mortgage',
    duedate: '2024-02-01',
    uploadDate: '2024-01-25T16:45:00Z',
    createdOn: '2024-01-25T16:45:00Z',
    fileSize: 98304,
    fileType: 'application/pdf',
  },
  {
    id: 5,
    title: 'Internet Service Bill',
    category: 'Internet/Phone',
    duedate: '2024-02-10',
    uploadDate: '2024-01-22T11:30:00Z',
    createdOn: '2024-01-22T11:30:00Z',
    fileSize: 134217,
    fileType: 'application/pdf',
  },
  {
    id: 6,
    title: 'Credit Card Statement',
    category: 'Credit Card',
    duedate: '2024-02-20',
    uploadDate: '2024-01-28T13:20:00Z',
    createdOn: '2024-01-28T13:20:00Z',
    fileSize: 278528,
    fileType: 'application/pdf',
  },
  {
    id: 7,
    title: 'Netflix Subscription',
    category: 'Subscription',
    duedate: '2024-02-05',
    uploadDate: '2024-01-19T08:45:00Z',
    createdOn: '2024-01-19T08:45:00Z',
    fileSize: 87040,
    fileType: 'image/png',
  },
  {
    id: 8,
    title: 'Property Tax Assessment',
    category: 'Tax',
    duedate: '2024-03-15',
    uploadDate: '2024-01-30T15:10:00Z',
    createdOn: '2024-01-30T15:10:00Z',
    fileSize: 512000,
    fileType: 'application/pdf',
  },
] as const;