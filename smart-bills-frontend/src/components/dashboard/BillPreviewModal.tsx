import React, { useState, useEffect } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { billService } from '../../services/billService';

interface BillPreviewModalProps {
  billId: number;
  billTitle: string;
  isOpen: boolean;
  onClose: () => void;
}

export const BillPreviewModal: React.FC<BillPreviewModalProps> = ({
  billId,
  billTitle,
  isOpen,
  onClose,
}) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileType, setFileType] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [zoomLevel, setZoomLevel] = useState(1);

  useEffect(() => {
    if (isOpen && billId) {
      loadPreview();
    }
    
    // Cleanup URL when modal closes
    return () => {
      if (previewUrl) {
        window.URL.revokeObjectURL(previewUrl);
      }
    };
  }, [isOpen, billId]);

  const loadPreview = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await billService.previewBill(billId);
      
      if (response.success && response.data) {
        const blob = response.data;
        const url = window.URL.createObjectURL(blob);
        setPreviewUrl(url);
        setFileType(blob.type);
      } else {
        setError(response.error || 'Failed to load bill preview');
      }
    } catch (err) {
      setError('An unexpected error occurred while loading the preview');
      console.error('Error loading bill preview:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    if (previewUrl) {
      window.URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    setFileType(null);
    setZoomLevel(1);
    setError(null);
    onClose();
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      handleClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50"
      onClick={handleBackdropClick}
    >
      <div className="relative top-4 mx-auto p-0 border w-full max-w-6xl h-[calc(100vh-2rem)] shadow-lg rounded-lg bg-white">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900 truncate">
            Preview: {billTitle}
          </h3>
          <div className="flex items-center space-x-3">
            {/* Zoom Controls for Images */}
            {fileType?.startsWith('image/') && (
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setZoomLevel(prev => Math.max(0.5, prev - 0.25))}
                  className="px-2 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded transition-colors duration-150"
                  disabled={zoomLevel <= 0.5}
                >
                  Zoom Out
                </button>
                <span className="text-sm text-gray-600 min-w-[60px] text-center">
                  {Math.round(zoomLevel * 100)}%
                </span>
                <button
                  onClick={() => setZoomLevel(prev => Math.min(3, prev + 0.25))}
                  className="px-2 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded transition-colors duration-150"
                  disabled={zoomLevel >= 3}
                >
                  Zoom In
                </button>
                <button
                  onClick={() => setZoomLevel(1)}
                  className="px-2 py-1 text-sm bg-blue-100 hover:bg-blue-200 text-blue-700 rounded transition-colors duration-150"
                >
                  Reset
                </button>
              </div>
            )}
            <button
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600 transition-colors duration-150"
              aria-label="Close preview"
            >
              <XMarkIcon className="h-6 w-6" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="h-[calc(100%-4rem)] p-4">
          {isLoading && (
            <div className="flex items-center justify-center h-full">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              <span className="ml-3 text-gray-600">Loading preview...</span>
            </div>
          )}

          {error && (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <div className="text-red-500 mb-4">
                  <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 15.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                </div>
                <h4 className="text-lg font-medium text-gray-900 mb-2">Preview Failed</h4>
                <p className="text-gray-600 mb-4">{error}</p>
                <button
                  onClick={loadPreview}
                  className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  Try Again
                </button>
              </div>
            </div>
          )}

          {previewUrl && !isLoading && !error && (
            <div className="w-full h-full flex items-center justify-center bg-gray-50 rounded overflow-auto">
              {fileType?.startsWith('image/') ? (
                <img
                  src={previewUrl}
                  alt={billTitle}
                  className="object-contain rounded transition-transform duration-200"
                  style={{ 
                    transform: `scale(${zoomLevel})`,
                    maxHeight: zoomLevel <= 1 ? '100%' : 'none',
                    maxWidth: zoomLevel <= 1 ? '100%' : 'none'
                  }}
                />
              ) : (
                <iframe
                  src={`${previewUrl}#view=FitH&zoom=page-width&toolbar=0&navpanes=0&scrollbar=0`}
                  className="w-full h-full border-0 rounded"
                  title={`Preview of ${billTitle}`}
                  style={{ minHeight: '500px' }}
                />
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end p-4 border-t border-gray-200">
          <button
            onClick={handleClose}
            className="px-4 py-2 bg-gray-300 text-gray-800 text-sm font-medium rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};