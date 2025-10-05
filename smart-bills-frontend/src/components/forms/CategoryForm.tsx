import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { Category } from '../../types';

// Validation schema for category creation
const categorySchema = z.object({
  categoryName: z.string()
    .min(1, 'Category name is required')
    .min(2, 'Category name must be at least 2 characters')
    .max(50, 'Category name must be less than 50 characters')
    .regex(/^[a-zA-Z0-9\s\-_]+$/, 'Category name can only contain letters, numbers, spaces, hyphens, and underscores')
});

type CategoryFormData = z.infer<typeof categorySchema>;

interface CategoryFormProps {
  onSubmit: (data: Omit<Category, 'id'>) => void;
  onCancel: () => void;
  isLoading?: boolean;
  existingCategories?: Category[];
  initialData?: Partial<Category>;
}

const CategoryForm: React.FC<CategoryFormProps> = ({
  onSubmit,
  onCancel,
  isLoading = false,
  existingCategories = [],
  initialData
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
    reset,
    watch,
    setError
  } = useForm<CategoryFormData>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      categoryName: initialData?.categoryName || ''
    },
    mode: 'onChange'
  });

  const watchedName = watch('categoryName');

  const handleFormSubmit = (data: CategoryFormData) => {
    const trimmedName = data.categoryName.trim();
    
    console.log('Existing categories:', existingCategories);
    
    // Check for duplicate category names (case-insensitive)
    const isDuplicate = existingCategories.some(
      category => category?.categoryName?.toLowerCase() === trimmedName.toLowerCase()
    );
    
    if (isDuplicate) {
      setError('categoryName', {
        type: 'manual',
        message: 'A category with this name already exists'
      });
      return;
    }

    onSubmit({ categoryName: trimmedName });
  };

  const handleCancel = () => {
    reset();
    onCancel();
  };

  const handleReset = () => {
    reset({ categoryName: '' });
  };

  return (
    <div className="bg-white">
      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
        {/* Category Name Field */}
        <div>
          <label htmlFor="categoryName" className="block text-sm font-medium text-gray-700 mb-2">
            Category Name <span className="text-red-500">*</span>
          </label>
          <input
            {...register('categoryName')}
            type="text"
            id="categoryName"
            disabled={isLoading}
            placeholder="Enter category name (e.g., Utilities, Insurance)"
            className={`
              w-full px-3 py-2 border rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500
              ${errors.categoryName 
                ? 'border-red-300 focus:ring-red-500 focus:border-red-500' 
                : 'border-gray-300'
              }
              ${isLoading ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'}
            `}
          />
          {errors.categoryName && (
            <p className="mt-1 text-sm text-red-600">
              {errors.categoryName.message}
            </p>
          )}
          <p className="mt-1 text-xs text-gray-500">
            {watchedName?.length || 0}/50 characters
          </p>
        </div>

        {/* Form Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-200">
          <button
            type="button"
            onClick={handleReset}
            disabled={isLoading}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Clear
          </button>
          
          <div className="flex items-center space-x-3">
            <button
              type="button"
              onClick={handleCancel}
              disabled={isLoading}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            
            <button
              type="submit"
              disabled={isLoading || !isValid}
              className="px-6 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Creating...</span>
                </div>
              ) : (
                'Create Category'
              )}
            </button>
          </div>
        </div>

        {/* Form Status */}
        <div className="text-xs text-gray-500">
          {isValid ? '✓ Ready to create category' : '⚠ Please enter a valid category name'}
        </div>
      </form>
    </div>
  );
};

export default CategoryForm;