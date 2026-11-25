import React from 'react';
import { useParams } from 'react-router-dom';
import { usePageTitle } from '../hooks/usePageTitle';
import { PageContainer } from '../components/layout/PageContainer';
import { Breadcrumbs } from '../components/navigation/Breadcrumbs';
import { BackButton } from '../components/navigation/BackButton';
import { PersonGrid } from '../components/people/PersonGrid';
import { useTeam } from '../hooks/useTeam';
import { Spinner } from '../components/ui/Spinner';
import { ErrorState } from '../components/ui/ErrorState';
import { FolderTree, Users } from 'lucide-react';

export const GroupPage: React.FC = () => {
  usePageTitle('Group');
  const { slug, groupSlug } = useParams<{ slug: string; groupSlug: string }>();
  const { data: team, loading, error, refetch } = useTeam(slug);

  if (loading) {
    return (
      <PageContainer>
        <Spinner label="Loading group details..." className="py-24" />
      </PageContainer>
    );
  }

  if (error || !team) {
    return (
      <PageContainer>
        <ErrorState
          title="Team Not Found"
          message={error || 'Unable to locate the specified team.'}
          onRetry={refetch}
        />
      </PageContainer>
    );
  }

  const group = team.groups?.find(
    (g) => g.slug === groupSlug || g.id === groupSlug
  );

  if (!group) {
    return (
      <PageContainer>
        <ErrorState
          title="Group Not Found"
          message={`The sub-group "${groupSlug}" was not found within ${team.name}.`}
        />
      </PageContainer>
    );
  }

  const groupMembers = team.members.filter(
    (m) => m.group_id === group.id || m.group_slug === group.slug
  );

  return (
    <PageContainer>
      <div className="space-y-8 pb-12">
        {/* Top Breadcrumbs */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-neutral-200 dark:border-neutral-800">
          <Breadcrumbs
            items={[
              { label: 'TeamHub', path: '/teamhub' },
              { label: 'Teams', path: '/teamhub/teams' },
              { label: team.name, path: `/teamhub/teams/${team.slug}` },
              { label: group.name },
            ]}
          />
          <BackButton
            fallbackPath={`/teamhub/teams/${team.slug}`}
            label={`Back to ${team.name}`}
          />
        </div>

        {/* Group Banner */}
        <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-orange-500/10 text-[#ea580c] flex items-center justify-center shrink-0">
              <FolderTree className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#ea580c]">
                {team.name} Sub-Group
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white tracking-tight">
                {group.name}
              </h1>
              {group.description && (
                <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1 max-w-xl">
                  {group.description}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold text-neutral-500 bg-neutral-100 dark:bg-neutral-800 px-3.5 py-2 rounded-lg shrink-0">
            <Users className="w-4 h-4 text-neutral-400" />
            <span>
              {groupMembers.length}{' '}
              {groupMembers.length === 1 ? 'Assigned Member' : 'Assigned Members'}
            </span>
          </div>
        </div>

        {/* Members in this Group */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-neutral-900 dark:text-white uppercase tracking-tight pb-2 border-b border-neutral-200 dark:border-neutral-800">
            Group Members
          </h2>
          <PersonGrid
            people={groupMembers}
            emptyTitle={`No members in ${group.name}`}
            emptyDescription="No members have been assigned to this sub-group yet."
            columns={3}
          />
        </div>
      </div>
    </PageContainer>
  );
};
