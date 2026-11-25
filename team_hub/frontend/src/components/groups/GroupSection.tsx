import React from 'react';
import { Group } from '../../types/group';
import { Person } from '../../types/person';
import { PersonGrid } from '../people/PersonGrid';
import { FolderTree, Users } from 'lucide-react';

export interface GroupSectionProps {
  group: Group;
  members: Person[];
  teamSlug?: string;
}

export const GroupSection: React.FC<GroupSectionProps> = ({
  group,
  members,
}) => {
  return (
    <div className="space-y-6 pt-6 first:pt-0">
      {/* Group Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b-2 border-neutral-200 dark:border-neutral-800">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-orange-500/10 text-[#ea580c] flex items-center justify-center font-bold text-xs">
            <FolderTree className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xl font-bold uppercase tracking-tight text-neutral-900 dark:text-neutral-100">
              {group.name}
            </h3>
            {group.description && (
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                {group.description}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-neutral-500 bg-neutral-100 dark:bg-neutral-800/80 px-3 py-1.5 rounded-lg shrink-0">
          <Users className="w-3.5 h-3.5" />
          <span>{members.length} {members.length === 1 ? 'Member' : 'Members'}</span>
        </div>
      </div>

      {/* Group Members Grid */}
      <PersonGrid
        people={members}
        emptyTitle={`No members in ${group.name}`}
        emptyDescription={`There are currently no active members assigned to ${group.name}.`}
        columns={3}
      />
    </div>
  );
};
