import React, { useState } from 'react';
import { PageContainer } from '../components/layout/PageContainer';
import { TeamGrid } from '../components/teams/TeamGrid';
import { Breadcrumbs } from '../components/navigation/Breadcrumbs';
import { useTeams } from '../hooks/useTeams';
import { usePageTitle } from '../hooks/usePageTitle';
import { Search, Layers } from 'lucide-react';

export const TeamsPage: React.FC = () => {
  usePageTitle('Teams');
  const [searchQuery, setSearchQuery] = useState('');
  const { data: teams, loading, error, refetch } = useTeams({ is_active: true });

  const filteredTeams = teams.filter((team) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      team.name.toLowerCase().includes(q) ||
      team.description.toLowerCase().includes(q) ||
      (team.capabilities && team.capabilities.some((c) => c.toLowerCase().includes(q))) ||
      (team.project_lead_name && team.project_lead_name.toLowerCase().includes(q))
    );
  });

  return (
    <PageContainer>
      <div className="space-y-8">
        <Breadcrumbs items={[{ label: 'TeamHub', path: '/teamhub' }, { label: 'Teams' }]} />

        {/* Header with Search */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-neutral-200 dark:border-neutral-800">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#ea580c] flex items-center gap-1.5 mb-1.5">
              <Layers className="w-3.5 h-3.5" />
              <span>All Teams</span>
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 dark:text-white tracking-tight">
              All BM Teams
            </h1>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1 max-w-xl">
              Browse all operational teams, engineering squads, and strategic business units across BirthdayMessaging.
            </p>
          </div>

          <div className="w-full md:w-80">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-neutral-400">
                <Search className="w-4 h-4 text-[#ea580c]" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter teams..."
                className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl text-sm text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
              />
            </div>
          </div>
        </div>

        {/* Teams Grid */}
        <TeamGrid
          teams={filteredTeams}
          loading={loading}
          emptyTitle="No matching teams found"
          emptyDescription={`No teams matched your filter "${searchQuery}". Try a different keyword.`}
          columns={3}
        />
      </div>
    </PageContainer>
  );
};
