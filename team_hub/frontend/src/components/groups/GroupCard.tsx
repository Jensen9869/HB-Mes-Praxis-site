import React from 'react';
import { Link } from 'react-router-dom';
import { Group } from '../../types/group';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { FolderTree, Users, ArrowRight } from 'lucide-react';

export interface GroupCardProps {
  group: Group;
  teamSlug?: string;
}

export const GroupCard: React.FC<GroupCardProps> = ({ group, teamSlug }) => {
  const currentTeamSlug = teamSlug || group.team?.slug;
  const groupUrl = currentTeamSlug
    ? `/teamhub/teams/${currentTeamSlug}/groups/${group.slug}`
    : `/teamhub/teams`;

  return (
    <Card
      hoverEffect
      className="p-5 bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 flex flex-col justify-between"
    >
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="w-10 h-10 rounded-xl bg-orange-500/10 text-[#ea580c] flex items-center justify-center">
            <FolderTree className="w-5 h-5" />
          </div>
          {group.team?.name && (
            <Badge variant="neutral" size="sm">
              {group.team.name}
            </Badge>
          )}
        </div>

        <h3 className="text-base font-bold text-neutral-900 dark:text-white tracking-tight">
          {group.name}
        </h3>

        {group.description && (
          <p className="text-xs text-neutral-600 dark:text-neutral-400 line-clamp-2 mt-1.5 leading-relaxed">
            {group.description}
          </p>
        )}
      </div>

      <div className="pt-4 mt-4 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between text-xs">
        <span className="text-neutral-500 flex items-center gap-1">
          <Users className="w-3.5 h-3.5" />
          <span>{group.member_count ?? (group.members?.length || 0)} Members</span>
        </span>

        <Link
          to={groupUrl}
          className="font-semibold text-[#ea580c] hover:text-[#c2410c] dark:hover:text-orange-400 flex items-center gap-1"
        >
          <span>View Group</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </Card>
  );
};
