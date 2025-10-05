import React, { useState } from 'react';
import { EyeIcon, ArrowDownTrayIcon, TrashIcon } from '@heroicons/react/24/outline';
import type { Bill } from '../../types';

interface BillRowProps {
  bill: Bill;
  onPreview: (id: number) => void;
  onDownload: (id: number) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
  rowIndex?: number;
}

export const BillRow: React.FC<BillRowProps> = ({
  bill,
  onPreview,
  onDownload,
  onDelete,
  rowIndex = 0,
}) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return 'Invalid Date';
    }
  };

  const handlePreview = () => {
    onPreview(bill.id);
  };

  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      await onDownload(bill.id);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleDeleteClick = () => {
    setShowDeleteConfirm(true);
  };

  const handleDeleteConfirm = async () => {
    setIsDeleting(true);
    try {
      await onDelete(bill.id);
    } finally {
      setIsDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  const handleDeleteCancel = () => {
    setShowDeleteConfirm(false);
  };

  return (
    <>
      <tr 
        className="bg-white hover:bg-gray-50 transition-colors duration-150"
        role="row"
        aria-rowindex={rowIndex + 2} // +2 because header is row 1
      >
        {/* Bill ID */}
        <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-900" role="gridcell">
          <span aria-label={`Bill ID ${bill.id}`}>#{bill.id}</span>
        </td>

        {/* Name */}
        <td className="px-4 py-4 text-sm text-gray-900" role="gridcell">
          <div className="max-w-xs truncate" title={bill.title}>
            {bill.title}
          </div>
        </td>

        {/* Due Date */}
        <td className="px-4 py-4 whitespace-nowrap text-center text-sm text-gray-600" role="gridcell">
          <span aria-label={bill.duedate ? `Due date ${formatDate(bill.duedate)}` : 'No due date'}>
            {bill.duedate ? formatDate(bill.duedate) : 'No due date'}
          </span>
        </td>

        {/* Created */}
        <td className="px-4 py-4 whitespace-nowrap text-center text-sm text-gray-600" role="gridcell">
          <span aria-label={`Created on ${formatDate(bill.createdOn || bill.createdDate || bill.created_at || bill.uploadDate)}`}>
            {formatDate(bill.createdOn || bill.createdDate || bill.created_at || bill.uploadDate)}
          </span>
        </td>

        {/* Actions */}
        <td className="px-4 py-4 whitespace-nowrap text-right text-sm font-medium" role="gridcell">
          <div className="flex justify-end items-center space-x-2" role="group" aria-label="Bill actions">
            <button
              onClick={handlePreview}
              className="p-1 text-gray-600 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 rounded transition-colors duration-150"
              aria-label={`Preview bill ${bill.title}`}
              type="button"
            >
              <EyeIcon className="w-4 h-4" aria-hidden="true" />
            </button>
            
            <button
              onClick={handleDownload}
              disabled={isDownloading}
              className="p-1 text-gray-600 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 rounded transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label={isDownloading ? `Downloading bill ${bill.title}` : `Download bill ${bill.title}`}
              type="button"
            >
              {isDownloading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-600" aria-hidden="true"></div>
              ) : (
                <ArrowDownTrayIcon className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
            
            <button
              onClick={handleDeleteClick}
              disabled={isDeleting}
              className="p-1 text-gray-600 hover:text-red-600 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-1 rounded transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label={`Delete bill ${bill.title}`}
              type="button"
            >
              <TrashIcon className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </td>
      </tr>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div 
          className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
          aria-describedby="delete-modal-description"
        >
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3 text-center">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100">
                <TrashIcon className="h-6 w-6 text-red-600" aria-hidden="true" />
              </div>
              <h3 id="delete-modal-title" className="text-lg font-medium text-gray-900 mt-4">
                Delete Bill
              </h3>
              <div className="mt-2 px-7 py-3">
                <p id="delete-modal-description" className="text-sm text-gray-500">
                  Are you sure you want to delete "{bill.title}"? This action cannot be undone.
                </p>
              </div>
              <div className="flex justify-center space-x-4 mt-4">
                <button
                  onClick={handleDeleteCancel}
                  className="px-4 py-2 bg-gray-300 text-gray-800 text-sm font-medium rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300 focus:ring-offset-2"
                  type="button"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteConfirm}
                  disabled={isDeleting}
                  className="px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  type="button"
                  aria-describedby="delete-modal-description"
                >
                  {isDeleting ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};