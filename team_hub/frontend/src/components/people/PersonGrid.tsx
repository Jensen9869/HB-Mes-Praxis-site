import React from 'react';
import { Person } from '../../types/person';
import { PersonCard } from './PersonCard';
import { Skeleton } from '../ui/Skeleton';
import { EmptyState } from '../ui/EmptyState';
import { Users } from 'lucide-react';

export interface PersonGridProps {
  people: Person[];
  loading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  showCategory?: boolean;
  columns?: 2 | 3 | 4;
}

export const PersonGrid: React.FC<PersonGridProps> = ({
  people,
  loading = false,
  emptyTitle = 'No members found',
  emptyDescription = 'There are currently no individuals matching this criteria in TeamHub.',
  showCategory = true,
  columns = 3,
}) => {
  if (loading) {
    return (
      <div
        className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-${columns} gap-6`}
      >
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="p-5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 space-y-4"
          >
            <div className="flex justify-between items-start">
              <Skeleton className="w-16 h-16 rounded-2xl" />
              <Skeleton className="w-7 h-7 rounded-lg" />
            </div>
            <div className="space-y-2">
              <Skeleton className="w-3/4 h-5" />
              <Skeleton className="w-1/2 h-3.5" />
            </div>
            <Skeleton className="w-full h-12" />
            <Skeleton className="w-1/3 h-4" />
          </div>
        ))}
      </div>
    );
  }

  if (!people || people.length === 0) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        icon={<Users className="w-6 h-6" />}
      />
    );
  }

  const colClasses = {
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
  };

  return (
    <div className={`grid ${colClasses[columns]} gap-6`}>
      {people.map((person) => (
        <PersonCard
          key={person.id}
          person={person}
          showCategory={showCategory}
        />
      ))}
    </div>
  );
};
