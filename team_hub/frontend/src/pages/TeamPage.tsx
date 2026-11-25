import React from 'react';
import { useParams } from 'react-router-dom';
import { usePageTitle } from '../hooks/usePageTitle';
import { PageContainer } from '../components/layout/PageContainer';
import { TeamHeader } from '../components/teams/TeamHeader';
import { GroupSection } from '../components/groups/GroupSection';
import { PersonCard } from '../components/people/PersonCard';
import { PersonGrid } from '../components/people/PersonGrid';
import { useTeam } from '../hooks/useTeam';
import { Spinner } from '../components/ui/Spinner';
import { ErrorState } from '../components/ui/ErrorState';
import { Award, Users, FolderTree } from 'lucide-react';

export const TeamPage: React.FC = () => {
  usePageTitle('Team');
  const { slug } = useParams<{ slug: string }>();
  const { data: team, loading, error, refetch } = useTeam(slug);

  if (loading) {
    return (
      <PageContainer>
        <Spinner label="Loading team details..." className="py-24" />
      </PageContainer>
    );
  }

  if (error || !team) {
    return (
      <PageContainer>
        <ErrorState
          title="Team Not Found"
          message={error || `We could not find the team specified by "${slug}".`}
          onRetry={refetch}
        />
      </PageContainer>
    );
  }

  // Filter members by group
  const unassignedMembers = team.members.filter((m) => !m.group_id);
  const projectLead = team.project_lead || team.members.find((m) => m.is_lead);

  return (
    <PageContainer>
      <div className="space-y-12 pb-12">
        {/* Team Banner & Metadata */}
        <TeamHeader team={team} />

        {/* Project Lead Spotlight Section (if present) */}
        {projectLead && (
          <div className="space-y-4 pt-2">
            <div className="flex items-center gap-2 pb-2 border-b border-neutral-200 dark:border-neutral-800">
              <Award className="w-5 h-5 text-amber-500" />
              <h3 className="text-lg font-bold text-neutral-900 dark:text-neutral-100 uppercase tracking-tight">
                Project Leadership
              </h3>
            </div>
            <div className="max-w-md">
              <PersonCard person={projectLead} />
            </div>
          </div>
        )}

        {/* Sub-Groups & Assigned Members (API-driven groups like Group A, Group B, etc.) */}
        {team.groups && team.groups.length > 0 ? (
          <div className="space-y-10 pt-2">
            <div className="flex items-center gap-2 pb-2 border-b border-neutral-200 dark:border-neutral-800">
              <FolderTree className="w-5 h-5 text-[#ea580c]" />
              <h3 className="text-lg font-bold text-neutral-900 dark:text-neutral-100 uppercase tracking-tight">
                Team Sub-Groups &amp; Member Assignments
              </h3>
            </div>

            {team.groups.map((group) => {
              const groupMembers = team.members.filter(
                (m) => m.group_id === group.id || m.group_slug === group.slug
              );

              return (
                <GroupSection
                  key={group.id}
                  group={group}
                  members={groupMembers}
                  teamSlug={team.slug}
                />
              );
            })}
          </div>
        ) : null}

        {/* All / Unassigned Team Members */}
        {unassignedMembers.length > 0 && (
          <div className="space-y-6 pt-6">
            <div className="flex items-center gap-2 pb-2 border-b border-neutral-200 dark:border-neutral-800">
              <Users className="w-5 h-5 text-neutral-500" />
              <h3 className="text-lg font-bold text-neutral-900 dark:text-neutral-100 uppercase tracking-tight">
                General Team Members
              </h3>
            </div>
            <PersonGrid people={unassignedMembers} columns={3} />
          </div>
        )}
      </div>
    </PageContainer>
  );
};
