import React, { useEffect, useState } from 'react';
import { usePageTitle } from '../hooks/usePageTitle';
import { PageContainer } from '../components/layout/PageContainer';
import { CategoryHeader } from '../components/categories/CategoryHeader';
import { PersonGrid } from '../components/people/PersonGrid';
import { peopleApi } from '../api/people.api';
import { AlumniDirectory } from '../types/person';
import { Users } from 'lucide-react';

/**
 * BM Alumni (production spec sections 8-10): alumni grouped by their
 * former team ("Web Development Alumni", ...). Uses the grouped public
 * endpoint; alumni without a recorded former team appear under the general
 * section. Visual language reuses the approved category page components.
 */
export const AlumniPage: React.FC = () => {
  usePageTitle('Alumni');
  const title = 'BM Alumni';
  const [directory, setDirectory] = useState<AlumniDirectory | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const data = await peopleApi.getAlumniGrouped();
        if (!cancelled) {
          setDirectory(data);
          setLoading(false);
        }
      } catch {
        // Grouping is a presentation nicety; fall back to an empty view
        // on failure rather than breaking the page.
        if (!cancelled) {
          setDirectory({ teams: [], unassigned: [], total: 0 });
          setLoading(false);
        }
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const total = directory?.total ?? 0;
  const teams = directory?.teams ?? [];
  const unassigned = directory?.unassigned ?? [];

  return (
    <PageContainer>
      <div className="space-y-8 pb-16">
        <CategoryHeader
          title={title}
          tagline="Honored Former Contributors & Builders"
          description="Celebrating the talented individuals who have previously contributed their expertise and dedication to the evolution of BirthdayMessaging."
          categoryKey="alumni"
          memberCount={total}
        />

        {teams.map((group) => (
          <section key={group.team_slug ?? 'general'} className="space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-neutral-200 dark:border-neutral-800">
              <Users className="w-5 h-5 text-neutral-500 dark:text-neutral-400" />
              <h3 className="text-lg font-bold text-neutral-900 dark:text-neutral-100 uppercase tracking-tight">
                {(group.team_name || 'General') + ' Alumni'}
              </h3>
            </div>
            <PersonGrid
              people={group.members}
              loading={loading}
              emptyTitle={`No ${(group.team_name || 'General') + ' Alumni'} listed yet`}
              emptyDescription={`There are currently no individuals listed under this alumni group.`}
              columns={3}
              showCategory={false}
            />
          </section>
        ))}

        <section className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-neutral-200 dark:border-neutral-800">
            <Users className="w-5 h-5 text-neutral-500 dark:text-neutral-400" />
            <h3 className="text-lg font-bold text-neutral-900 dark:text-neutral-100 uppercase tracking-tight">
              {teams.length > 0 ? 'Other Alumni' : title}
            </h3>
          </div>
          <PersonGrid
            people={unassigned}
            loading={loading}
            emptyTitle={`No ${title} listed yet`}
            emptyDescription={`There are currently no individuals listed under the ${title} category.`}
            columns={3}
            showCategory={false}
          />
        </section>
      </div>
    </PageContainer>
  );
};
