import React from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { Category, BillUploadDto } from '../../types';

// Validation schema
const billMetadataSchema = z.object({
  title: z.string()
    .min(1, 'Title is required')
    .min(3, 'Title must be at least 3 characters')
    .max(100, 'Title must be less than 100 characters'),
  category: z.string()
    .min(1, 'Category is required'),
  duedate: z.string().optional()
});

type BillMetadataFormData = z.infer<typeof billMetadataSchema>;

interface BillMetadataFormProps {
  categories: Category[];
  onSubmit: (data: BillUploadDto) => void;
  isLoading?: boolean;
  initialData?: Partial<BillUploadDto>;
  disabled?: boolean;
}

const BillMetadataForm: React.FC<BillMetadataFormProps> = ({
  categories,
  onSubmit,
  isLoading = false,
  initialData,
  disabled = false
}) => {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isValid },
    reset,
    watch
  } = useForm<BillMetadataFormData>({
    resolver: zodResolver(billMetadataSchema),
    defaultValues: {
      title: initialData?.title || '',
      category: initialData?.category || '',
      duedate: initialData?.duedate || ''
    },
    mode: 'onChange'
  });

  const watchedValues = watch();

  const handleFormSubmit = (data: BillMetadataFormData) => {
    const submitData: BillUploadDto = {
      title: data.title.trim(),
      category: data.category,
      duedate: data.duedate || undefined
    };
    onSubmit(submitData);
  };

  const resetForm = () => {
    reset({
      title: '',
      category: '',
      duedate: ''
    });
  };



  // Get today's date for min date validation
  const today = new Date().toISOString().split('T')[0];

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      {/* Title Field */}
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
          Bill Title <span className="text-red-500">*</span>
        </label>
        <input
          {...register('title')}
          type="text"
          id="title"
          disabled={disabled || isLoading}
          placeholder="Enter bill title (e.g., Electric Bill - January 2024)"
          className={`
            w-full px-3 py-2 border rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500
            ${errors.title 
              ? 'border-red-300 focus:ring-red-500 focus:border-red-500' 
              : 'border-gray-300'
            }
            ${disabled || isLoading ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'}
          `}
        />
        {errors.title && (
          <p className="mt-1 text-sm text-red-600">
            {errors.title.message}
          </p>
        )}
        <p className="mt-1 text-xs text-gray-500">
          {watchedValues.title?.length || 0}/100 characters
        </p>
      </div>

      {/* Category Field */}
      <div>
        <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
          Category <span className="text-red-500">*</span>
        </label>
        <Controller
          name="category"
          control={control}
          render={({ field }) => (
            <select
              {...field}
              id="category"
              disabled={disabled || isLoading || categories.length === 0}
              className={`
                w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500
                ${errors.category 
                  ? 'border-red-300 focus:ring-red-500 focus:border-red-500' 
                  : 'border-gray-300'
                }
                ${disabled || isLoading ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'}
              `}
            >
              <option value="">Select a category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.categoryName}>
                  {category.categoryName}
                </option>
              ))}
            </select>
          )}
        />
        {errors.category && (
          <p className="mt-1 text-sm text-red-600">
            {errors.category.message}
          </p>
        )}
        {categories.length === 0 && (
          <p className="mt-1 text-sm text-amber-600">
            No categories available. Please create a category first.
          </p>
        )}
      </div>

      {/* Due Date Field */}
      <div>
        <label htmlFor="duedate" className="block text-sm font-medium text-gray-700 mb-2">
          Due Date <span className="text-gray-400">(Optional)</span>
        </label>
        <input
          {...register('duedate')}
          type="date"
          id="duedate"
          min={today}
          disabled={disabled || isLoading}
          className={`
            w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500
            ${errors.duedate 
              ? 'border-red-300 focus:ring-red-500 focus:border-red-500' 
              : 'border-gray-300'
            }
            ${disabled || isLoading ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'}
          `}
        />
        {errors.duedate && (
          <p className="mt-1 text-sm text-red-600">
            {errors.duedate.message}
          </p>
        )}
        <p className="mt-1 text-xs text-gray-500">
          Leave empty if the bill has no specific due date
        </p>
      </div>

      {/* Form Actions */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-200">
        <button
          type="button"
          onClick={resetForm}
          disabled={disabled || isLoading}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Clear Form
        </button>
        
        <div className="flex items-center space-x-3">
          <div className="text-xs text-gray-500">
            {isValid ? '✓ Form is valid' : '⚠ Please fill required fields'}
          </div>
          
          <button
            type="submit"
            disabled={disabled || isLoading || !isValid || categories.length === 0}
            className="px-6 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Processing...</span>
              </div>
            ) : (
              'Save Metadata'
            )}
          </button>
        </div>
      </div>

      {/* Form Summary */}
      <div className="bg-gray-50 rounded-md p-3 text-xs text-gray-600">
        <p className="font-medium mb-1">Form Summary:</p>
        <ul className="space-y-1">
          <li>Title: {watchedValues.title ? `"${watchedValues.title}"` : 'Not set'}</li>
          <li>Category: {watchedValues.category || 'Not selected'}</li>
          <li>Due Date: {watchedValues.duedate || 'Not set'}</li>
        </ul>
      </div>
    </form>
  );
};

export default BillMetadataForm;