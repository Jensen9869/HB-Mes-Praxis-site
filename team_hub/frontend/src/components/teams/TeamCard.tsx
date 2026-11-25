import React from 'react';
import { Link } from 'react-router-dom';
import { Team } from '../../types/team';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { ImageWithFallback } from '../ui/ImageWithFallback';
import { ArrowRight, Users, FolderTree, Layers } from 'lucide-react';

export interface TeamCardProps {
  team: Team;
}

export const TeamCard: React.FC<TeamCardProps> = ({ team }) => {
  const teamUrl = `/teamhub/teams/${team.slug}`;

  return (
    <Card
      hoverEffect
      className="group flex flex-col justify-between bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800"
    >
      <div>
        {/* Team Banner / Imagery */}
        <div className="relative h-44 overflow-hidden bg-neutral-950">
          <ImageWithFallback
            src={team.photo_url}
            alt={team.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-85 group-hover:opacity-95"
            fallbackIcon={<Layers className="w-10 h-10 text-neutral-600" />}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/40 to-transparent" />
          
          <div className="absolute top-3 right-3 flex items-center gap-1.5">
            {team.is_active ? (
              <span className="text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-2 py-0.5 rounded backdrop-blur-xs">
                Active Team
              </span>
            ) : (
              <span className="text-[10px] font-semibold bg-neutral-800 text-neutral-400 px-2 py-0.5 rounded">
                Archived
              </span>
            )}
          </div>

          <div className="absolute bottom-3 left-4 right-4">
            <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight group-hover:text-orange-400 transition-colors">
              {team.name}
            </h3>
            {team.project_lead_name && (
              <p className="text-xs text-neutral-300 flex items-center gap-1 mt-0.5">
                <span className="text-[#ea580c] font-semibold">Lead:</span> {team.project_lead_name}
              </p>
            )}
          </div>
        </div>

        {/* Content Body */}
        <div className="p-5 space-y-3.5">
          <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 line-clamp-2 leading-relaxed">
            {team.description}
          </p>

          {/* Capabilities */}
          {team.capabilities && team.capabilities.length > 0 && (
            <div className="flex flex-wrap gap-1 pt-1">
              {team.capabilities.slice(0, 3).map((cap, i) => (
                <Badge key={i} variant="outline" size="sm">
                  {cap}
                </Badge>
              ))}
              {team.capabilities.length > 3 && (
                <span className="text-[10px] text-neutral-400 self-center pl-1">
                  +{team.capabilities.length - 3} more
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Footer Metrics & CTA */}
      <div className="px-5 py-3.5 bg-neutral-50/80 dark:bg-neutral-900/60 border-t border-neutral-100 dark:border-neutral-800/80 flex items-center justify-between text-xs text-neutral-500">
        <div className="flex items-center gap-3">
          {team.group_count !== undefined && (
            <span className="flex items-center gap-1 font-medium">
              <FolderTree className="w-3.5 h-3.5 text-neutral-400" />
              <span>{team.group_count} {team.group_count === 1 ? 'Group' : 'Groups'}</span>
            </span>
          )}
          {team.member_count !== undefined && (
            <span className="flex items-center gap-1 font-medium">
              <Users className="w-3.5 h-3.5 text-neutral-400" />
              <span>{team.member_count} {team.member_count === 1 ? 'Member' : 'Members'}</span>
            </span>
          )}
        </div>

        <Link
          to={teamUrl}
          className="inline-flex items-center gap-1 font-semibold text-[#ea580c] hover:text-[#c2410c] dark:hover:text-orange-400 transition-colors"
        >
          <span>Explore</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>
    </Card>
  );
};
