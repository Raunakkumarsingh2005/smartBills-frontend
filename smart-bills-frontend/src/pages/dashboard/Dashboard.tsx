import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';
import { BillsTable } from '../../components/dashboard/BillsTable';
import { BillPreviewModal } from '../../components/dashboard/BillPreviewModal';
import { BillUploadForm, CategoryModal } from '../../components/forms';
import { AppLayout } from '../../components/layout';
import { DemoIndicator, DashboardSkeleton, useToast } from '../../components/common';
import { billService } from '../../services/billService';
import type { Bill, Category } from '../../types';

export const Dashboard: React.FC = () => {
  const { state, fetchCategories, createCategory } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const toast = useToast();
  const [bills, setBills] = useState<Bill[]>([]);
  const [allBills, setAllBills] = useState<Bill[]>([]); // Store all bills for search functionality
  const [isLoading, setIsLoading] = useState(true);
  const [isSearching, setIsSearching] = useState(false);
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [error, setError] = useState<string | null>(null);
  const [previewModal, setPreviewModal] = useState<{
    isOpen: boolean;
    billId: number | null;
    billTitle: string;
  }>({
    isOpen: false,
    billId: null,
    billTitle: '',
  });
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [categoryLoading, setCategoryLoading] = useState(false);

  // Fetch bills and categories on component mount
  useEffect(() => {
    fetchBills();
    fetchCategories();
  }, []); // Empty dependency array to run only once on mount

  // Handle initial search from URL parameters
  useEffect(() => {
    const initialSearchQuery = searchParams.get('search');
    if (initialSearchQuery && allBills.length > 0 && !isLoading) {
      // Only perform search if we have bills loaded and not currently loading
      const performInitialSearch = async () => {
        try {
          setIsSearching(true);
          setError(null);
          
          const response = await billService.searchBills(initialSearchQuery);
          
          if (response.success && response.data) {
            setBills(response.data);
          } else {
            setError(response.error || 'Failed to search bills');
            setBills([]);
          }
        } catch (err) {
          setError('An unexpected error occurred while searching bills');
          console.error('Error searching bills:', err);
          setBills([]);
        } finally {
          setIsSearching(false);
        }
      };
      
      performInitialSearch();
    }
  }, [allBills.length, isLoading]); // Remove searchParams to prevent loops, only run when bills are loaded

  const fetchBills = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await billService.getAllBills();
      
      if (response.success && response.data) {
        setAllBills(response.data); // Store all bills
        setBills(response.data); // Display all bills initially
      } else {
        const errorMessage = response.error || 'Failed to fetch bills';
        setError(errorMessage);
        toast.error('Failed to load bills', errorMessage);
      }
    } catch (err) {
      const errorMessage = 'An unexpected error occurred while fetching bills';
      setError(errorMessage);
      toast.error('Error loading bills', errorMessage);
      console.error('Error fetching bills:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePreview = (id: number) => {
    const bill = bills.find(b => b.id === id);
    setPreviewModal({
      isOpen: true,
      billId: id,
      billTitle: bill?.title || `Bill #${id}`,
    });
  };

  const handleClosePreview = () => {
    setPreviewModal({
      isOpen: false,
      billId: null,
      billTitle: '',
    });
  };

  const handleDownload = async (id: number): Promise<void> => {
    try {
      const bill = bills.find(b => b.id === id);
      const response = await billService.downloadBill(id);
      
      if (response.success && response.data) {
        // Determine file extension from blob type (most reliable) or bill fileType
        const mimeType = response.data.type || bill?.fileType || 'application/pdf';
        const extension = billService.getFileExtensionFromMimeType(mimeType);
        const filename = bill ? `${bill.title}${extension}` : `bill-${id}${extension}`;
        billService.triggerFileDownload(response.data, filename);
      } else {
        setError(response.error || 'Failed to download bill');
        throw new Error(response.error || 'Failed to download bill');
      }
    } catch (err) {
      const errorMessage = 'An unexpected error occurred while downloading the bill';
      setError(errorMessage);
      console.error('Error downloading bill:', err);
      throw err;
    }
  };

  const handleDelete = async (id: number): Promise<void> => {
    try {
      const response = await billService.deleteBill(id);
      
      if (response.success) {
        // Remove bill from both current bills and all bills
        setBills(prevBills => prevBills.filter(bill => bill.id !== id));
        setAllBills(prevBills => prevBills.filter(bill => bill.id !== id));
        toast.success('Bill deleted successfully', 'The bill has been permanently removed from your account.');
      } else {
        const errorMessage = response.error || 'Failed to delete bill';
        setError(errorMessage);
        toast.error('Failed to delete bill', errorMessage);
        throw new Error(errorMessage);
      }
    } catch (err) {
      const errorMessage = 'An unexpected error occurred while deleting the bill';
      setError(errorMessage);
      toast.error('Error deleting bill', errorMessage);
      console.error('Error deleting bill:', err);
      // Refresh bills list to ensure UI is in sync with server
      await fetchBills();
      throw err;
    }
  };

  const handleUploadSuccess = () => {
    setShowUploadModal(false);
    toast.success('Bill uploaded successfully', 'Your bill has been uploaded and is now available in your dashboard.');
    fetchBills(); // Refresh the bills list after successful upload
    // If there's an active search, re-run it to include new bill if it matches
    if (searchQuery.trim()) {
      setTimeout(() => handleSearch(searchQuery), 100);
    }
  };

  const handleUploadCancel = () => {
    setShowUploadModal(false);
  };

  const handleCreateCategory = async (categoryData: Omit<Category, 'id'>) => {
    console.log('handleCreateCategory called with:', categoryData);
    try {
      setCategoryLoading(true);
      console.log('About to call createCategory');
      await createCategory(categoryData);
      console.log('createCategory completed successfully');
      setShowCategoryModal(false);
      toast.success('Category created successfully', `The category "${categoryData.categoryName}" has been created and is now available for use.`);
      // Categories are automatically updated in the global state via the context
    } catch (err) {
      // Error is handled in the context and set in global state
      console.error('Error in handleCreateCategory:', err);
      toast.error('Failed to create category', 'Please try again or contact support if the problem persists.');
    } finally {
      console.log('Setting categoryLoading to false');
      setCategoryLoading(false);
    }
  };

  const handleCategoryModalClose = () => {
    setShowCategoryModal(false);
  };

  const handleSearch = useCallback(async (query: string) => {
    setSearchQuery(query);
    
    // Update URL parameters
    if (query.trim()) {
      setSearchParams({ search: query });
    } else {
      setSearchParams({});
    }
    
    // If query is empty, show all bills
    if (!query.trim()) {
      setBills(allBills);
      setIsSearching(false);
      return;
    }

    try {
      setIsSearching(true);
      setError(null);
      
      const response = await billService.searchBills(query);
      
      if (response.success && response.data) {
        setBills(response.data);
      } else {
        setError(response.error || 'Failed to search bills');
        setBills([]); // Show empty results on error
      }
    } catch (err) {
      setError('An unexpected error occurred while searching bills');
      console.error('Error searching bills:', err);
      setBills([]); // Show empty results on error
    } finally {
      setIsSearching(false);
    }
  }, [allBills, setSearchParams]); // Memoize with proper dependencies

  const dashboardContent = (
    <div className="space-y-6">
      {/* Demo Mode Indicator */}
      <DemoIndicator />

      {/* Welcome Section */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Welcome back, {state.user?.username}!
        </h1>
        <p className="text-gray-600">
          Manage your bills and stay organized with Smart Bills.
        </p>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-800">{error}</p>
              <button
                onClick={() => setError(null)}
                className="mt-2 text-sm text-red-600 hover:text-red-500 underline"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bills Table Section */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              {searchQuery.trim() ? `Search Results for "${searchQuery}"` : 'Your Bills'}
            </h2>
            {searchQuery.trim() && (
              <p className="text-sm text-gray-500 mt-1">
                {bills.length} {bills.length === 1 ? 'bill' : 'bills'} found
              </p>
            )}
          </div>
          <div className="flex space-x-3">
            {searchQuery.trim() && (
              <button 
                onClick={() => handleSearch('')}
                className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Clear Search
              </button>
            )}
            <button 
              onClick={() => {
                console.log('Create Category button clicked');
                setShowCategoryModal(true);
                console.log('showCategoryModal set to true');
              }}
              className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Create Category
            </button>
            <button 
              onClick={() => setShowUploadModal(true)}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Upload Bill
            </button>
          </div>
        </div>
        
        <BillsTable
          bills={bills}
          isLoading={isLoading || isSearching}
          onPreview={handlePreview}
          onDownload={handleDownload}
          onDelete={handleDelete}
        />
        
        {/* No results message for search */}
        {searchQuery.trim() && bills.length === 0 && !isLoading && !isSearching && (
          <div className="text-center py-8">
            <p className="text-gray-500 text-lg">No bills found for "{searchQuery}"</p>
            <p className="text-gray-400 text-sm mt-2">Try adjusting your search terms</p>
          </div>
        )}
      </div>

      {/* Bill Preview Modal */}
      {previewModal.billId && (
        <BillPreviewModal
          billId={previewModal.billId}
          billTitle={previewModal.billTitle}
          isOpen={previewModal.isOpen}
          onClose={handleClosePreview}
        />
      )}

      {/* Bill Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-white">
            <BillUploadForm
              onSuccess={handleUploadSuccess}
              onCancel={handleUploadCancel}
              isModal={true}
              categories={state.categories}
              isLoadingCategories={state.isLoading}
            />
          </div>
        </div>
      )}

      {/* Category Creation Modal */}
      <CategoryModal
        isOpen={showCategoryModal}
        onClose={handleCategoryModalClose}
        onSubmit={handleCreateCategory}
        isLoading={categoryLoading}
        existingCategories={state.categories}
      />
    </div>
  );

  return (
    <AppLayout onSearch={handleSearch} searchValue={searchQuery}>
      {isLoading && bills.length === 0 ? <DashboardSkeleton /> : dashboardContent}
    </AppLayout>
  );
};