import React from 'react';
import { Category } from '../../types/category';
import { CategoryCard } from './CategoryCard';
import { Skeleton } from '../ui/Skeleton';

export interface CategoryGridProps {
  categories: Category[];
  loading?: boolean;
}

export const CategoryGrid: React.FC<CategoryGridProps> = ({
  categories,
  loading = false,
}) => {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="p-6 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 space-y-4"
          >
            <Skeleton className="w-12 h-12 rounded-2xl" />
            <Skeleton className="w-2/3 h-5" />
            <Skeleton className="w-full h-12" />
          </div>
        ))}
      </div>
    );
  }

  // Filter only public visibility categories for general display
  const visibleCategories = categories.filter((c) => c.public_visibility !== false);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {visibleCategories.map((category) => (
        <CategoryCard key={category.id} category={category} />
      ))}
    </div>
  );
};
