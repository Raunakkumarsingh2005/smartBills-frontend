import { vi } from 'vitest'
import { User, Bill, Category } from '../types'

// Mock data
export const mockUser: User = {
  id: 1,
  username: 'testuser',
  email: 'test@example.com'
}

export const mockBill: Bill = {
  id: 1,
  title: 'Test Bill',
  category: 'Utilities',
  duedate: '2024-12-31',
  uploadDate: '2024-01-01',
  fileSize: 1024,
  fileType: 'pdf'
}

export const mockCategory: Category = {
  id: 1,
  name: 'Utilities'
}

export const mockBills: Bill[] = [
  mockBill,
  {
    id: 2,
    title: 'Another Bill',
    category: 'Insurance',
    duedate: '2024-11-30',
    uploadDate: '2024-01-02',
    fileSize: 2048,
    fileType: 'pdf'
  }
]

export const mockCategories: Category[] = [
  mockCategory,
  { id: 2, name: 'Insurance' },
  { id: 3, name: 'Medical' }
]

// Mock API responses
export const mockApiResponse = <T>(data: T) => ({
  success: true,
  data,
  message: 'Success'
})

export const mockApiError = (message: string) => ({
  success: false,
  error: message
})

// Mock services
export const mockAuthService = {
  login: vi.fn(),
  register: vi.fn(),
  forgotPassword: vi.fn(),
  resetPassword: vi.fn(),
  logout: vi.fn()
}

export const mockBillService = {
  getAllBills: vi.fn(),
  uploadBill: vi.fn(),
  deleteBill: vi.fn(),
  previewBill: vi.fn(),
  downloadBill: vi.fn(),
  searchBills: vi.fn()
}

export const mockCategoryService = {
  getAllCategories: vi.fn(),
  createCategory: vi.fn()
}

// Mock file for testing
export const createMockFile = (name: string, size: number, type: string): File => {
  const file = new File(['test content'], name, { type })
  Object.defineProperty(file, 'size', { value: size })
  return file
}