// Authentication Types
export interface LoginDto {
  username: string;
  password: string;
}

export interface SignUpDto {
  username: string;
  email: string;
  password: string;
}

export interface User {
  id: number;
  username: string;
  email: string;
}

// Backend Login Response Type
export interface BackendLoginResponse {
  Jwt: string;
  message: string;
  user: User;
  status: string;
}

// Bill Management Types
export interface BillUploadDto {
  title: string;
  category: string;
  duedate?: string; // ISO date string
}

export interface Bill {
  id: number;
  title: string;
  category: string;
  duedate?: string;
  uploadDate: string;
  createdOn?: string; // Backend field name for created date
  createdDate?: string; // Alternative field name that backend might use
  created_at?: string; // Another common field name
  fileSize?: number;
  fileType?: string;
}

export interface Category {
  id: number;
  categoryName: string;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

// Application State Types
export interface AppState {
  user: User | null;
  bills: Bill[];
  categories: Category[];
  isLoading: boolean;
  error: string | null;
}

// Context Types
export interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  login: (credentials: LoginDto) => Promise<void>;
  logout: () => void;
  uploadBill: (file: File, metadata: BillUploadDto) => Promise<void>;
  deleteBill: (id: number) => Promise<void>;
  searchBills: (query: string) => Promise<void>;
  fetchCategories: () => Promise<void>;
  createCategory: (category: Omit<Category, 'id'>) => Promise<void>;
}

// Action Types for State Management
export type AppAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_USER'; payload: User | null }
  | { type: 'SET_BILLS'; payload: Bill[] }
  | { type: 'SET_CATEGORIES'; payload: Category[] }
  | { type: 'ADD_BILL'; payload: Bill }
  | { type: 'REMOVE_BILL'; payload: number }
  | { type: 'ADD_CATEGORY'; payload: Category };