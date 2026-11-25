import React from 'react';
import { cn } from '../../lib/utils';
import { Filter } from 'lucide-react';

export interface SearchFiltersProps {
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
  categories: { key: string; name: string }[];
  className?: string;
}

export const SearchFilters: React.FC<SearchFiltersProps> = ({
  selectedCategory,
  onSelectCategory,
  categories,
  className,
}) => {
  return (
    <div className={cn('flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none', className)}>
      <span className="text-xs font-semibold text-neutral-400 flex items-center gap-1 shrink-0 pl-1 pr-2">
        <Filter className="w-3 h-3" />
        <span>Filter:</span>
      </span>

      <button
        onClick={() => onSelectCategory('')}
        className={cn(
          'px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all duration-150',
          selectedCategory === ''
            ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-semibold shadow-xs'
            : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700'
        )}
      >
        All Categories
      </button>

      {categories.map((cat) => (
        <button
          key={cat.key}
          onClick={() => onSelectCategory(cat.key)}
          className={cn(
            'px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all duration-150',
            selectedCategory === cat.key
              ? 'bg-[#ea580c] text-white font-semibold shadow-xs'
              : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700'
          )}
        >
          {cat.name}
        </button>
      ))}
    </div>
  );
};
