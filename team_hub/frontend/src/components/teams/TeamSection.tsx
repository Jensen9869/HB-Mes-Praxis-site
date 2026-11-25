import React from 'react';
import { Team } from '../../types/team';
import { TeamCard } from './TeamCard';
import { Button } from '../ui/Button';
import { Link } from 'react-router-dom';
import { ArrowRight, Layers } from 'lucide-react';

export interface TeamSectionProps {
  teams: Team[];
  title?: string;
  subtitle?: string;
  limit?: number;
  showViewAll?: boolean;
}

export const TeamSection: React.FC<TeamSectionProps> = ({
  teams,
  title = 'Explore BM Teams',
  subtitle = 'Discover the multidisciplinary divisions powering technology, strategy, security, and growth.',
  limit,
  showViewAll = true,
}) => {
  const displayedTeams = limit ? teams.slice(0, limit) : teams;

  return (
    <section className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#ea580c] mb-1.5">
            <Layers className="w-3.5 h-3.5" />
            <span>Organizational Divisions</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white tracking-tight">
            {title}
          </h2>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1 max-w-xl">
            {subtitle}
          </p>
        </div>

        {showViewAll && (
          <Link to="/teamhub/teams" className="shrink-0">
            <Button
              variant="outline"
              size="sm"
              icon={<ArrowRight className="w-3.5 h-3.5" />}
              iconPosition="right"
            >
              View All Teams
            </Button>
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {displayedTeams.map((team) => (
          <TeamCard key={team.id} team={team} />
        ))}
      </div>
    </section>
  );
};
