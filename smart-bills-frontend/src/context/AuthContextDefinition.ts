import { createContext } from 'react';
import type { AppContextType } from '../types';

// Create context
export const AuthContext = createContext<AppContextType | undefined>(undefined);