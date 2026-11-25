import React from 'react';
import { Group } from '../../types/group';
import { GroupCard } from './GroupCard';
import { Skeleton } from '../ui/Skeleton';
import { EmptyState } from '../ui/EmptyState';
import { FolderTree } from 'lucide-react';

export interface GroupGridProps {
  groups: Group[];
  loading?: boolean;
  teamSlug?: string;
}

export const GroupGrid: React.FC<GroupGridProps> = ({
  groups,
  loading = false,
  teamSlug,
}) => {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="p-5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 space-y-3"
          >
            <Skeleton className="w-10 h-10 rounded-xl" />
            <Skeleton className="w-2/3 h-5" />
            <Skeleton className="w-full h-10" />
          </div>
        ))}
      </div>
    );
  }

  if (!groups || groups.length === 0) {
    return (
      <EmptyState
        title="No groups configured"
        description="This team has not been divided into sub-groups yet."
        icon={<FolderTree className="w-6 h-6" />}
      />
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {groups.map((group) => (
        <GroupCard key={group.id} group={group} teamSlug={teamSlug} />
      ))}
    </div>
  );
};
