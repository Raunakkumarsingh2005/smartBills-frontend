import React from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import CategoryForm from './CategoryForm';
import type { Category } from '../../types';

interface CategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<Category, 'id'>) => void;
  isLoading?: boolean;
  existingCategories?: Category[];
}

const CategoryModal: React.FC<CategoryModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  isLoading = false,
  existingCategories = []
}) => {
  console.log('CategoryModal rendered with isOpen:', isOpen);
  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handleSubmit = (data: Omit<Category, 'id'>) => {
    onSubmit(data);
  };

  const handleCancel = () => {
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50"
      onClick={handleBackdropClick}
    >
      <div className="relative top-20 mx-auto p-0 border w-11/12 max-w-md shadow-lg rounded-lg bg-white">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">
            Create New Category
          </h3>
          <button
            onClick={onClose}
            disabled={isLoading}
            className="text-gray-400 hover:text-gray-600 transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Close modal"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4">
          <CategoryForm
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            isLoading={isLoading}
            existingCategories={existingCategories}
          />
        </div>
      </div>
    </div>
  );
};

export default CategoryModal;