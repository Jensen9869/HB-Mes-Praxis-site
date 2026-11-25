import React from 'react';
import { TeamDetail } from '../../types/team';
import { Breadcrumbs } from '../navigation/Breadcrumbs';
import { BackButton } from '../navigation/BackButton';
import { Badge } from '../ui/Badge';
import { ImageWithFallback } from '../ui/ImageWithFallback';
import { Layers, Award, Users, FolderTree } from 'lucide-react';

export interface TeamHeaderProps {
  team: TeamDetail;
}

export const TeamHeader: React.FC<TeamHeaderProps> = ({ team }) => {
  return (
    <div className="space-y-6">
      {/* Top Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-neutral-200 dark:border-neutral-800">
        <Breadcrumbs
          items={[
            { label: 'TeamHub', path: '/teamhub' },
            { label: 'Teams', path: '/teamhub/teams' },
            { label: team.name },
          ]}
        />
        <BackButton fallbackPath="/teamhub/teams" label="Back to Teams" />
      </div>

      {/* Hero Banner */}
      <div className="relative rounded-2xl overflow-hidden bg-neutral-950 text-white p-6 sm:p-10 border border-neutral-800 shadow-lg">
        <div className="absolute inset-0 z-0">
          <ImageWithFallback
            src={team.photo_url}
            alt={team.name}
            className="w-full h-full object-cover opacity-35"
            fallbackIcon={<Layers className="w-20 h-20 text-neutral-700" />}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-neutral-950 via-neutral-950/80 to-transparent" />
        </div>

        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#ea580c] bg-orange-500/15 border border-orange-500/30 px-3 py-1 rounded-md">
              BM Team
            </span>
            {team.is_active && (
              <span className="text-xs font-medium text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-md">
                Active Organization
              </span>
            )}
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white">
            {team.name}
          </h1>

          <p className="text-sm sm:text-base text-neutral-300 leading-relaxed max-w-2xl">
            {team.description}
          </p>

          {/* Quick Metrics */}
          <div className="pt-2 flex flex-wrap items-center gap-4 text-xs sm:text-sm text-neutral-300">
            {team.project_lead_name && (
              <div className="flex items-center gap-1.5 bg-black/40 backdrop-blur-xs px-3 py-1.5 rounded-lg border border-white/10">
                <Award className="w-4 h-4 text-amber-400" />
                <span>
                  <span className="text-neutral-400">Project Lead:</span>{' '}
                  <strong className="text-white">{team.project_lead_name}</strong>
                </span>
              </div>
            )}

            <div className="flex items-center gap-1.5 bg-black/40 backdrop-blur-xs px-3 py-1.5 rounded-lg border border-white/10">
              <FolderTree className="w-4 h-4 text-orange-400" />
              <span>
                {team.groups?.length || 0}{' '}
                {team.groups?.length === 1 ? 'Sub-Group' : 'Sub-Groups'}
              </span>
            </div>

            <div className="flex items-center gap-1.5 bg-black/40 backdrop-blur-xs px-3 py-1.5 rounded-lg border border-white/10">
              <Users className="w-4 h-4 text-blue-400" />
              <span>
                {team.members?.length || 0}{' '}
                {team.members?.length === 1 ? 'Total Member' : 'Total Members'}
              </span>
            </div>
          </div>

          {/* Capabilities */}
          {team.capabilities && team.capabilities.length > 0 && (
            <div className="pt-2">
              <p className="text-xs font-bold uppercase tracking-wider text-neutral-300 mb-2.5">
                Core Capabilities &amp; Focus Areas
              </p>
              <div className="flex flex-wrap gap-2">
                {team.capabilities.map((cap, idx) => (
                  <Badge
                    key={idx}
                    variant="neutral"
                    size="sm"
                    className="bg-orange-500/15 text-orange-300 border border-orange-400/40 shadow-sm"
                  >
                    {cap}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
