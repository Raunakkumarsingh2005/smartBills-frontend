import React, { useReducer, useEffect, useRef, useCallback } from 'react';
import type { ReactNode } from 'react';
import { authService } from '../services/authService';
import { categoryService } from '../services/categoryService';
import { TokenManager } from '../utils/tokenManager';
import { AuthContext } from './AuthContextDefinition';
import type { LoginDto, AppState, AppAction, AppContextType, Category } from '../types';

// Initial state
const initialState: AppState = {
  user: null,
  bills: [],
  categories: [],
  isLoading: false,
  error: null,
};

// Reducer function
const appReducer = (state: AppState, action: AppAction): AppState => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'SET_USER':
      return { ...state, user: action.payload };
    case 'SET_BILLS':
      return { ...state, bills: action.payload };
    case 'SET_CATEGORIES':
      return { ...state, categories: action.payload };
    case 'ADD_BILL':
      return { ...state, bills: [...state.bills, action.payload] };
    case 'REMOVE_BILL':
      return { ...state, bills: state.bills.filter(bill => bill.id !== action.payload) };
    case 'ADD_CATEGORY':
      return { ...state, categories: [...state.categories, action.payload] };
    default:
      return state;
  }
};

// Provider component
interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const tokenCheckInterval = useRef<NodeJS.Timeout | null>(null);

  // Start checking for token expiry
  const startTokenExpiryCheck = useCallback(() => {
    // Clear existing interval
    if (tokenCheckInterval.current) {
      clearInterval(tokenCheckInterval.current);
    }

    // Check token validity every 15 minutes (reduced frequency to prevent excessive checks)
    tokenCheckInterval.current = setInterval(() => {
      const isValid = TokenManager.isTokenValid();
      const timeLeft = TokenManager.getTimeUntilExpiry();
      
      // Only logout if token is actually expired, not just invalid
      if (!isValid && timeLeft <= 0) {
        console.log('Token expired, logging out user');
        logout();
      }
    }, 15 * 60000); // Check every 15 minutes
  }, []);

  // Initialize user from localStorage on app start
  useEffect(() => {
    const initializeAuth = async () => {
      dispatch({ type: 'SET_LOADING', payload: true });
      
      try {
        const user = authService.getCurrentUser();
        const isAuthenticated = authService.isAuthenticated();
        
        console.log('Initializing auth:', { user, isAuthenticated });
        
        if (user && isAuthenticated) {
          dispatch({ type: 'SET_USER', payload: user });
          startTokenExpiryCheck();
        } else {
          // Clear any stale data
          dispatch({ type: 'SET_USER', payload: null });
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
        dispatch({ type: 'SET_USER', payload: null });
      } finally {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    };

    initializeAuth();

    // Cleanup interval on unmount
    return () => {
      if (tokenCheckInterval.current) {
        clearInterval(tokenCheckInterval.current);
      }
    };
  }, [startTokenExpiryCheck]);

  // Stop token expiry check
  const stopTokenExpiryCheck = useCallback(() => {
    if (tokenCheckInterval.current) {
      clearInterval(tokenCheckInterval.current);
      tokenCheckInterval.current = null;
    }
  }, []);

  // Logout function
  const logout = useCallback((): void => {
    console.log('Logout called');
    authService.logout();
    stopTokenExpiryCheck();
    dispatch({ type: 'SET_USER', payload: null });
    dispatch({ type: 'SET_BILLS', payload: [] });
    dispatch({ type: 'SET_CATEGORIES', payload: [] });
    dispatch({ type: 'SET_ERROR', payload: null });
  }, [stopTokenExpiryCheck]);



  // Login function
  const login = async (credentials: LoginDto): Promise<void> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });

    try {
      const response = await authService.login(credentials);
      
      console.log('Login response:', response);
      
      if (response.success && response.data) {
        console.log('Setting user:', response.data.user);
        dispatch({ type: 'SET_USER', payload: response.data.user });
        startTokenExpiryCheck();
      } else {
        throw new Error(response.error || 'Login failed');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Login failed';
      console.error('Login error:', errorMessage);
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };



  // Placeholder functions for bill and category management
  // These will be implemented in later tasks
  const uploadBill = useCallback(async (): Promise<void> => {
    // TODO: Implement in later task
    console.log('Upload bill not implemented yet');
  }, []);

  const deleteBill = useCallback(async (): Promise<void> => {
    // TODO: Implement in later task
    console.log('Delete bill not implemented yet');
  }, []);

  const searchBills = useCallback(async (): Promise<void> => {
    // TODO: Implement in later task
    console.log('Search bills not implemented yet');
  }, []);

  const fetchCategories = useCallback(async (): Promise<void> => {
    try {
      const response = await categoryService.getAllCategories();
      
      if (response.success && response.data) {
        dispatch({ type: 'SET_CATEGORIES', payload: response.data });
      } else {
        throw new Error(response.error || 'Failed to fetch categories');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch categories';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      throw error;
    }
  }, []);

  const createCategory = useCallback(async (categoryData: Omit<Category, 'id'>): Promise<void> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });

    try {
      const response = await categoryService.createCategory(categoryData);
      
      if (response.success && response.data) {
        dispatch({ type: 'ADD_CATEGORY', payload: response.data });
      } else {
        throw new Error(response.error || 'Failed to create category');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create category';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  const contextValue: AppContextType = {
    state,
    dispatch,
    login,
    logout,
    uploadBill,
    deleteBill,
    searchBills,
    fetchCategories,
    createCategory,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

