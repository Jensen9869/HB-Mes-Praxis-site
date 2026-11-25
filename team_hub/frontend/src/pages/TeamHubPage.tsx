import React from 'react';
import { usePageTitle } from '../hooks/usePageTitle';
import { PageContainer } from '../components/layout/PageContainer';
import { TeamGrid } from '../components/teams/TeamGrid';
import { CategoryGrid } from '../components/categories/CategoryGrid';
import { useTeams } from '../hooks/useTeams';
import { useCategories } from '../hooks/useCategories';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Search, Layers, Users, ArrowRight } from 'lucide-react';

export const TeamHubPage: React.FC = () => {
  usePageTitle('TeamHub');
  const { data: teams, loading: teamsLoading, error: teamsError, refetch: refetchTeams } = useTeams({ is_active: true });
  const { data: categories, loading: categoriesLoading } = useCategories();

  return (
    <PageContainer>
      <div className="space-y-12">
        {/* Top Banner / Welcome — matches Hero image: dark gradient tangerine→blue */}
        <div className="p-6 sm:p-10 rounded-3xl bg-gradient-to-br from-[#431407] via-slate-900 to-slate-900 text-white border border-slate-800 shadow-md relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-3 z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-orange-500/20 text-orange-400 text-xs font-bold uppercase tracking-wider">
              <span>Central Hub</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight">
              Welcome to <span className="text-[#ea580c]">BM TeamHub</span>
            </h2>
            <p className="text-sm text-neutral-300 leading-relaxed">
              Explore the complete organizational structure of BirthdayMessaging. Access all teams, specialized groups, project leads, and member categories.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 z-10 w-full sm:w-auto">
            <Link to="/teamhub/search" className="w-full sm:w-auto">
              <Button variant="primary" size="md" icon={<Search className="w-4 h-4" />} iconPosition="left" className="w-full sm:w-auto">
                Search Members
              </Button>
            </Link>
            <Link to="/teamhub/teams" className="w-full sm:w-auto">
              <Button variant="secondary" size="md" className="w-full sm:w-auto bg-neutral-800 text-white hover:bg-neutral-700">
                View All Teams
              </Button>
            </Link>
          </div>
        </div>

        {/* Section 1: All Teams */}
        <div className="space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-200 dark:border-neutral-800">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#ea580c] mb-1">
                <Layers className="w-3.5 h-3.5" />
                <span>Organizational Structure</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-neutral-900 dark:text-white tracking-tight">
                All Teams
              </h3>
            </div>
            <span className="text-xs font-semibold text-neutral-500">
              {teams.length} Active Teams
            </span>
          </div>

          <TeamGrid
            teams={teams}
            loading={teamsLoading}
            columns={3}
          />
        </div>

        {/* Section 2: Organizational Categories */}
        <div className="space-y-6 pt-4">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-200 dark:border-neutral-800">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#ea580c] mb-1">
                <Users className="w-3.5 h-3.5" />
                <span>People Classification</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-neutral-900 dark:text-white tracking-tight">
                Member Categories
              </h3>
            </div>
          </div>

          <CategoryGrid
            categories={categories}
            loading={categoriesLoading}
          />
        </div>
      </div>
    </PageContainer>
  );
};
