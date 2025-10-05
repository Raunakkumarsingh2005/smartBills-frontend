import React from 'react';
import { Header } from './Header';
import { SkipLinks } from '../common/SkipLink';

interface AppLayoutProps {
  children: React.ReactNode;
  onSearch?: (query: string) => void;
  searchValue?: string;
}

export const AppLayout: React.FC<AppLayoutProps> = ({ 
  children, 
  onSearch, 
  searchValue 
}) => {
  return (
    <div className="min-h-screen bg-gray-50">
      <SkipLinks />
      <Header onSearch={onSearch} searchValue={searchValue} />
      <main 
        id="main-content" 
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
        role="main"
        aria-label="Main content"
      >
        {children}
      </main>
    </div>
  );
};