import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';
import { SearchBar } from '../common';
import { 
  Bars3Icon, 
  XMarkIcon, 
  UserCircleIcon,
  ArrowRightStartOnRectangleIcon,
  DocumentTextIcon
} from '@heroicons/react/24/outline';

interface HeaderProps {
  onSearch?: (query: string) => void;
  searchValue?: string;
}

export const Header: React.FC<HeaderProps> = ({ onSearch, searchValue = "" }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const { state, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const toggleUserMenu = () => {
    setIsUserMenuOpen(!isUserMenuOpen);
  };

  const handleSearch = (query: string) => {
    if (onSearch) {
      onSearch(query);
    }
  };

  // Show search bar only on dashboard page
  const showSearchBar = location.pathname === '/dashboard';

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo and Brand */}
          <div className="flex items-center">
            <div className="flex-shrink-0 flex items-center">
              <DocumentTextIcon className="h-8 w-8 text-blue-600" />
              <span className="ml-2 text-xl font-bold text-gray-900">Smart Bills</span>
            </div>
          </div>

          {/* Search Bar - Desktop */}
          {showSearchBar && (
            <div id="search" className="hidden md:flex flex-1 max-w-lg mx-8">
              <SearchBar
                onSearch={handleSearch}
                placeholder="Search your bills..."
                initialValue={searchValue}
                className="w-full"
              />
            </div>
          )}

          {/* Desktop Navigation */}
          <nav id="navigation" className="hidden md:flex space-x-8" role="navigation" aria-label="Main navigation">
            <Link
              to="/dashboard"
              className="text-gray-900 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-150"
            >
              Dashboard
            </Link>
            <Link
              to="/dashboard"
              className="text-gray-500 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-150"
            >
              Bills
            </Link>
            <Link
              to="/dashboard"
              className="text-gray-500 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-150"
            >
              Categories
            </Link>
          </nav>

          {/* User Menu */}
          <div className="hidden md:flex items-center space-x-4">
            <div className="relative">
              <button
                onClick={toggleUserMenu}
                className="flex items-center space-x-2 text-gray-700 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded-md p-2"
                aria-expanded={isUserMenuOpen}
                aria-haspopup="true"
                aria-label="User menu"
                type="button"
              >
                <UserCircleIcon className="h-6 w-6" aria-hidden="true" />
                <span className="text-sm font-medium">{state.user?.username}</span>
              </button>

              {/* User Dropdown Menu */}
              {isUserMenuOpen && (
                <div 
                  className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 border border-gray-200"
                  role="menu"
                  aria-orientation="vertical"
                  aria-labelledby="user-menu-button"
                >
                  <div className="px-4 py-2 text-sm text-gray-700 border-b border-gray-100" role="none">
                    <div className="font-medium">{state.user?.username}</div>
                    <div className="text-gray-500">{state.user?.email}</div>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 focus:outline-none focus:bg-gray-100 transition-colors duration-150"
                    role="menuitem"
                    type="button"
                  >
                    <ArrowRightStartOnRectangleIcon className="h-4 w-4 mr-2" aria-hidden="true" />
                    Sign out
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={toggleMobileMenu}
              className="text-gray-700 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded-md p-2"
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-menu"
              aria-label={isMobileMenuOpen ? "Close main menu" : "Open main menu"}
              type="button"
            >
              {isMobileMenuOpen ? (
                <XMarkIcon className="h-6 w-6" aria-hidden="true" />
              ) : (
                <Bars3Icon className="h-6 w-6" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        {isMobileMenuOpen && (
          <div 
            id="mobile-menu" 
            className="md:hidden border-t border-gray-200"
            role="menu"
            aria-orientation="vertical"
          >
            {/* Mobile Search Bar */}
            {showSearchBar && (
              <div className="px-2 pt-3 pb-2">
                <SearchBar
                  onSearch={handleSearch}
                  placeholder="Search your bills..."
                  initialValue={searchValue}
                  className="w-full"
                />
              </div>
            )}
            
            <div className="px-2 pt-2 pb-3 space-y-1" role="none">
              <Link
                to="/dashboard"
                className="text-gray-900 hover:text-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 block px-3 py-2 rounded-md text-base font-medium transition-colors duration-150"
                onClick={() => setIsMobileMenuOpen(false)}
                role="menuitem"
              >
                Dashboard
              </Link>
              <Link
                to="/dashboard"
                className="text-gray-500 hover:text-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 block px-3 py-2 rounded-md text-base font-medium transition-colors duration-150"
                onClick={() => setIsMobileMenuOpen(false)}
                role="menuitem"
              >
                Bills
              </Link>
              <Link
                to="/dashboard"
                className="text-gray-500 hover:text-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 block px-3 py-2 rounded-md text-base font-medium transition-colors duration-150"
                onClick={() => setIsMobileMenuOpen(false)}
                role="menuitem"
              >
                Categories
              </Link>
            </div>
            
            {/* Mobile User Menu */}
            <div className="pt-4 pb-3 border-t border-gray-200">
              <div className="flex items-center px-5">
                <UserCircleIcon className="h-8 w-8 text-gray-400" />
                <div className="ml-3">
                  <div className="text-base font-medium text-gray-800">{state.user?.username}</div>
                  <div className="text-sm font-medium text-gray-500">{state.user?.email}</div>
                </div>
              </div>
              <div className="mt-3 px-2 space-y-1">
                <button
                  onClick={handleLogout}
                  className="flex items-center w-full px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors duration-150"
                  type="button"
                >
                  <ArrowRightStartOnRectangleIcon className="h-5 w-5 mr-2" aria-hidden="true" />
                  Sign out
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Overlay for mobile menu */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-25 z-40 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Overlay for user menu */}
      {isUserMenuOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setIsUserMenuOpen(false)}
        />
      )}
    </header>
  );
};