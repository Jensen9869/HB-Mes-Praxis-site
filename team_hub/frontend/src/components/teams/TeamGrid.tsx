import React from 'react';
import { Team } from '../../types/team';
import { TeamCard } from './TeamCard';
import { Skeleton } from '../ui/Skeleton';
import { EmptyState } from '../ui/EmptyState';
import { Layers } from 'lucide-react';

export interface TeamGridProps {
  teams: Team[];
  loading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  columns?: 2 | 3;
}

export const TeamGrid: React.FC<TeamGridProps> = ({
  teams,
  loading = false,
  emptyTitle = 'No teams available',
  emptyDescription = 'There are no active teams registered in the BM TeamHub system.',
  columns = 3,
}) => {
  if (loading) {
    return (
      <div
        className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-${columns} gap-6 sm:gap-8`}
      >
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 overflow-hidden space-y-3"
          >
            <Skeleton className="h-44 w-full rounded-none" />
            <div className="p-5 space-y-3">
              <Skeleton className="w-2/3 h-6" />
              <Skeleton className="w-full h-12" />
              <div className="flex gap-2 pt-2">
                <Skeleton className="w-16 h-5" />
                <Skeleton className="w-16 h-5" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!teams || teams.length === 0) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        icon={<Layers className="w-6 h-6" />}
      />
    );
  }

  const gridCols = columns === 2 ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';

  return (
    <div className={`grid ${gridCols} gap-6 sm:gap-8`}>
      {teams.map((team) => (
        <TeamCard key={team.id} team={team} />
      ))}
    </div>
  );
};
