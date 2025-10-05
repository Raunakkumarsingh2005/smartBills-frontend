import type { User, Bill, Category, ApiResponse } from '../types';
import { DEMO_CREDENTIALS, SAMPLE_CATEGORIES, SAMPLE_BILLS } from '../constants';

/**
 * Demo Service for providing sample data and demo functionality
 * This service simulates API responses for demo purposes
 */
export class DemoService {
  private static readonly DEMO_USER: User = {
    id: 999,
    username: DEMO_CREDENTIALS.USERNAME,
    email: DEMO_CREDENTIALS.EMAIL,
  };

  private static readonly DEMO_TOKEN = 'demo_jwt_token_12345';

  /**
   * Check if the current session is in demo mode
   */
  static isDemoMode(): boolean {
    const user = localStorage.getItem('user');
    if (!user) return false;
    
    try {
      const parsedUser = JSON.parse(user);
      return parsedUser.username === DEMO_CREDENTIALS.USERNAME;
    } catch {
      return false;
    }
  }

  /**
   * Check if credentials are demo credentials
   */
  static isDemoCredentials(username: string, password: string): boolean {
    return username === DEMO_CREDENTIALS.USERNAME && password === DEMO_CREDENTIALS.PASSWORD;
  }

  /**
   * Simulate demo login
   */
  static async simulateDemoLogin(): Promise<ApiResponse<{ user: User; token: string }>> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));

    return {
      success: true,
      data: {
        user: this.DEMO_USER,
        token: this.DEMO_TOKEN,
      },
      message: 'Demo login successful',
    };
  }

  /**
   * Get demo categories
   */
  static getDemoCategories(): Category[] {
    return SAMPLE_CATEGORIES.map(cat => ({ ...cat }));
  }

  /**
   * Get demo bills
   */
  static getDemoBills(): Bill[] {
    return SAMPLE_BILLS.map(bill => ({ ...bill }));
  }

  /**
   * Search demo bills
   */
  static searchDemoBills(query: string): Bill[] {
    if (!query.trim()) return this.getDemoBills();

    const searchTerm = query.toLowerCase();
    return SAMPLE_BILLS.filter(bill =>
      bill.title.toLowerCase().includes(searchTerm) ||
      bill.category.toLowerCase().includes(searchTerm)
    );
  }

  /**
   * Simulate bill preview for demo
   */
  static async simulateBillPreview(billId: number): Promise<ApiResponse<{ content: string; type: string }>> {
    await new Promise(resolve => setTimeout(resolve, 300));

    const bill = SAMPLE_BILLS.find(b => b.id === billId);
    if (!bill) {
      return {
        success: false,
        error: 'Bill not found',
      };
    }

    // Generate mock preview content based on bill type
    let content = '';
    if (bill.fileType === 'application/pdf') {
      content = `PDF Preview for: ${bill.title}\n\nThis is a demo preview of the bill document.\nCategory: ${bill.category}\nDue Date: ${bill.duedate || 'Not specified'}\nFile Size: ${bill.fileSize} bytes`;
    } else if (bill.fileType?.startsWith('image/')) {
      content = `data:${bill.fileType};base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==`;
    }

    return {
      success: true,
      data: {
        content,
        type: bill.fileType || 'application/pdf',
      },
      message: 'Preview loaded successfully',
    };
  }

  /**
   * Simulate bill download for demo
   */
  static async simulateBillDownload(billId: number): Promise<ApiResponse<Blob>> {
    await new Promise(resolve => setTimeout(resolve, 500));

    const bill = SAMPLE_BILLS.find(b => b.id === billId);
    if (!bill) {
      return {
        success: false,
        error: 'Bill not found',
      };
    }

    // Create a mock file blob
    const content = `Demo file content for: ${bill.title}`;
    const blob = new Blob([content], { type: bill.fileType || 'application/pdf' });

    return {
      success: true,
      data: blob,
      message: 'File downloaded successfully',
    };
  }

  /**
   * Simulate bill deletion for demo
   */
  static async simulateBillDelete(billId: number): Promise<ApiResponse<null>> {
    await new Promise(resolve => setTimeout(resolve, 300));

    const billExists = SAMPLE_BILLS.some(b => b.id === billId);
    if (!billExists) {
      return {
        success: false,
        error: 'Bill not found',
      };
    }

    return {
      success: true,
      data: null,
      message: 'Bill deleted successfully (demo mode)',
    };
  }

  /**
   * Simulate bill upload for demo
   */
  static async simulateBillUpload(file: File, metadata: any): Promise<ApiResponse<Bill>> {
    await new Promise(resolve => setTimeout(resolve, 1000));

    const newBill: Bill = {
      id: Date.now(), // Use timestamp as ID for demo
      title: metadata.title,
      category: metadata.category,
      duedate: metadata.duedate,
      uploadDate: new Date().toISOString(),
      createdOn: new Date().toISOString(), // Backend field name for created date
      fileSize: file.size,
      fileType: file.type,
    };

    return {
      success: true,
      data: newBill,
      message: 'Bill uploaded successfully (demo mode)',
    };
  }

  /**
   * Simulate category creation for demo
   */
  static async simulateCategoryCreate(categoryName: string): Promise<ApiResponse<Category>> {
    await new Promise(resolve => setTimeout(resolve, 300));

    const newCategory: Category = {
      id: Date.now(), // Use timestamp as ID for demo
      categoryName: categoryName,
    };

    return {
      success: true,
      data: newCategory,
      message: 'Category created successfully (demo mode)',
    };
  }

  /**
   * Initialize demo data in localStorage for offline demo experience
   */
  static initializeDemoData(): void {
    if (this.isDemoMode()) {
      // Store demo data in localStorage for consistent demo experience
      localStorage.setItem('demo_categories', JSON.stringify(this.getDemoCategories()));
      localStorage.setItem('demo_bills', JSON.stringify(this.getDemoBills()));
    }
  }

  /**
   * Clear demo data from localStorage
   */
  static clearDemoData(): void {
    localStorage.removeItem('demo_categories');
    localStorage.removeItem('demo_bills');
  }

  /**
   * Get stored demo data or fallback to default
   */
  static getStoredDemoCategories(): Category[] {
    try {
      const stored = localStorage.getItem('demo_categories');
      return stored ? JSON.parse(stored) : this.getDemoCategories();
    } catch {
      return this.getDemoCategories();
    }
  }

  /**
   * Get stored demo bills or fallback to default
   */
  static getStoredDemoBills(): Bill[] {
    try {
      const stored = localStorage.getItem('demo_bills');
      return stored ? JSON.parse(stored) : this.getDemoBills();
    } catch {
      return this.getDemoBills();
    }
  }

  /**
   * Update stored demo bills
   */
  static updateStoredDemoBills(bills: Bill[]): void {
    if (this.isDemoMode()) {
      localStorage.setItem('demo_bills', JSON.stringify(bills));
    }
  }

  /**
   * Update stored demo categories
   */
  static updateStoredDemoCategories(categories: Category[]): void {
    if (this.isDemoMode()) {
      localStorage.setItem('demo_categories', JSON.stringify(categories));
    }
  }
}