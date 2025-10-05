import { useContext } from 'react';
import { AuthContext } from './AuthContextDefinition';
import type { AppContextType } from '../types';

// Custom hook to use auth context
export const useAuth = (): AppContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};