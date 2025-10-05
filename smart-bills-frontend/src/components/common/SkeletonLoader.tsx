import React from 'react';

interface SkeletonProps {
  className?: string;
  width?: string;
  height?: string;
}

/**
 * Basic Skeleton Component
 * Displays an animated skeleton placeholder
 */
export const Skeleton: React.FC<SkeletonProps> = ({
  className = '',
  width = 'w-full',
  height = 'h-4',
}) => {
  return (
    <div
      className={`animate-pulse bg-gray-200 rounded ${width} ${height} ${className}`}
    />
  );
};

/**
 * Table Skeleton Component
 * Displays skeleton loading for table rows
 */
export const TableSkeleton: React.FC<{ rows?: number }> = ({ rows = 5 }) => {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      {/* Table Header Skeleton */}
      <div className="bg-gray-50 px-6 py-3 border-b border-gray-200">
        <div className="flex space-x-4">
          <Skeleton width="w-16" height="h-4" />
          <Skeleton width="w-32" height="h-4" />
          <Skeleton width="w-24" height="h-4" />
          <Skeleton width="w-24" height="h-4" />
          <Skeleton width="w-20" height="h-4" />
        </div>
      </div>
      
      {/* Table Rows Skeleton */}
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="px-6 py-4 border-b border-gray-100 last:border-b-0">
          <div className="flex items-center space-x-4">
            <Skeleton width="w-12" height="h-4" />
            <Skeleton width="w-48" height="h-4" />
            <Skeleton width="w-20" height="h-4" />
            <Skeleton width="w-20" height="h-4" />
            <div className="flex space-x-2">
              <Skeleton width="w-4" height="h-4" />
              <Skeleton width="w-4" height="h-4" />
              <Skeleton width="w-4" height="h-4" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

/**
 * Card Skeleton Component
 * Displays skeleton loading for card layouts
 */
export const CardSkeleton: React.FC = () => {
  return (
    <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
      <div className="space-y-4">
        <Skeleton width="w-3/4" height="h-6" />
        <Skeleton width="w-full" height="h-4" />
        <Skeleton width="w-5/6" height="h-4" />
        <div className="flex space-x-2 mt-4">
          <Skeleton width="w-20" height="h-8" />
          <Skeleton width="w-20" height="h-8" />
        </div>
      </div>
    </div>
  );
};

/**
 * Form Skeleton Component
 * Displays skeleton loading for form layouts
 */
export const FormSkeleton: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Skeleton width="w-24" height="h-4" />
        <Skeleton width="w-full" height="h-10" />
      </div>
      <div className="space-y-2">
        <Skeleton width="w-32" height="h-4" />
        <Skeleton width="w-full" height="h-10" />
      </div>
      <div className="space-y-2">
        <Skeleton width="w-28" height="h-4" />
        <Skeleton width="w-full" height="h-10" />
      </div>
      <div className="flex space-x-3">
        <Skeleton width="w-24" height="h-10" />
        <Skeleton width="w-20" height="h-10" />
      </div>
    </div>
  );
};

/**
 * Dashboard Skeleton Component
 * Displays skeleton loading for dashboard layout
 */
export const DashboardSkeleton: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Welcome Section Skeleton */}
      <CardSkeleton />
      
      {/* Action Buttons Skeleton */}
      <div className="flex space-x-4">
        <Skeleton width="w-32" height="h-10" />
        <Skeleton width="w-40" height="h-10" />
      </div>
      
      {/* Search Bar Skeleton */}
      <div className="flex justify-between items-center">
        <Skeleton width="w-64" height="h-10" />
        <Skeleton width="w-24" height="h-6" />
      </div>
      
      {/* Table Skeleton */}
      <TableSkeleton rows={8} />
    </div>
  );
};

export default Skeleton;