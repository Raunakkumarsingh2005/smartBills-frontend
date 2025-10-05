import React from 'react';
import type { Bill } from '../../types';
import { BillRow } from './BillRow.tsx';

interface BillsTableProps {
  bills: Bill[];
  isLoading?: boolean;
  onPreview: (id: number) => void;
  onDownload: (id: number) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}

export const BillsTable: React.FC<BillsTableProps> = ({
  bills,
  isLoading = false,
  onPreview,
  onDownload,
  onDelete,
}) => {
  if (isLoading) {
    return (
      <div className="w-full border border-gray-200 rounded-lg overflow-hidden">
        <div className="animate-pulse">
          <div className="bg-gray-50 border-b border-gray-200 p-4">
            <div className="h-4 bg-gray-300 rounded w-1/4"></div>
          </div>
          {[...Array(3)].map((_, index) => (
            <div key={index} className="bg-white border-b border-gray-100 p-4">
              <div className="flex space-x-4">
                <div className="h-4 bg-gray-300 rounded w-16"></div>
                <div className="h-4 bg-gray-300 rounded w-1/3"></div>
                <div className="h-4 bg-gray-300 rounded w-24"></div>
                <div className="h-4 bg-gray-300 rounded w-24"></div>
                <div className="h-4 bg-gray-300 rounded w-20"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (bills.length === 0) {
    return (
      <div className="w-full border border-gray-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200" role="table" aria-label="Bills table">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-20">
                  Bill ID
                </th>
                <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider min-w-[200px]">
                  Name
                </th>
                <th scope="col" className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-30">
                  Due Date
                </th>
                <th scope="col" className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-30">
                  Created
                </th>
                <th scope="col" className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider w-30">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white">
              <tr>
                <td colSpan={5} className="px-4 py-12 text-center">
                  <div className="text-gray-400 mb-4">
                    <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No bills found</h3>
                  <p className="text-gray-500">Upload your first bill to get started.</p>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full border border-gray-200 rounded-lg overflow-hidden">
      {/* Proper HTML Table for Accessibility */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200" role="table" aria-label="Bills table">
          <thead className="bg-gray-50">
            <tr>
              <th 
                scope="col" 
                className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-20"
                aria-sort="none"
              >
                Bill ID
              </th>
              <th 
                scope="col" 
                className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider min-w-[200px]"
                aria-sort="none"
              >
                Name
              </th>
              <th 
                scope="col" 
                className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-30"
                aria-sort="none"
              >
                Due Date
              </th>
              <th 
                scope="col" 
                className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-30"
                aria-sort="none"
              >
                Created
              </th>
              <th 
                scope="col" 
                className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider w-30"
                aria-label="Actions column"
              >
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-100">
            {bills.map((bill, index) => (
              <BillRow
                key={bill.id}
                bill={bill}
                onPreview={onPreview}
                onDownload={onDownload}
                onDelete={onDelete}
                rowIndex={index}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};