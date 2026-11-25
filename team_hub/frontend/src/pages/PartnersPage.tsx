import React from 'react';
import { PageContainer } from '../components/layout/PageContainer';
import { CategoryHeader } from '../components/categories/CategoryHeader';
import { PersonGrid } from '../components/people/PersonGrid';
import { usePeople } from '../hooks/usePeople';
import { useUniversityRegions } from '../hooks/useUniversityRegions';
import { usePageTitle } from '../hooks/usePageTitle';
import { Link } from 'react-router-dom';
import { Globe, ArrowRight, Building2, GraduationCap, Users } from 'lucide-react';

const REGION_COLORS: Record<string, string> = {
  africa: 'text-emerald-500 bg-emerald-500/10',
  europe: 'text-blue-500 bg-blue-500/10',
  asia: 'text-[#ea580c] bg-[#ea580c]/10',
  'asia pacific': 'text-[#ea580c] bg-[#ea580c]/10',
  'north america': 'text-violet-500 bg-violet-500/10',
  'south america': 'text-amber-500 bg-amber-500/10',
  oceania: 'text-cyan-500 bg-cyan-500/10',
};

function getRegionColor(slug: string): string {
  return REGION_COLORS[slug] || 'text-sky-500 bg-sky-500/10';
}

export const PartnersPage: React.FC = () => {
  usePageTitle('Partners');
  const { data: partners, loading } = usePeople({
    category: 'partners',
    is_active: true,
  });

  const { data: regions, loading: regionsLoading } = useUniversityRegions();

  return (
    <PageContainer>
      <div className="space-y-12 pb-16">
        {/* Partner People Section */}
        <div className="space-y-8">
          <CategoryHeader
            title="BM Partners"
            tagline="Strategic Collaborators & Enterprise Alliances"
            description="Key organizational partners, institutional affiliates, and enterprise allies driving long-term value and mutual technological advancement."
            categoryKey="partners"
            memberCount={partners.length}
          />

          <PersonGrid
            people={partners}
            loading={loading}
            emptyTitle="No BM Partners listed yet"
            emptyDescription="There are currently no individuals listed under the BM Partners category."
            columns={3}
            showCategory={false}
          />
        </div>

        {/* Divider */}
        <div className="border-t border-neutral-200 dark:border-neutral-800" />

        {/* BM University Partners Section */}
        <div className="space-y-6">
          {/* Section Header Card */}
          <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="flex items-start gap-4 max-w-2xl">
              <div className="w-14 h-14 rounded-2xl bg-[#ea580c]/10 text-[#ea580c] flex items-center justify-center shrink-0">
                <GraduationCap className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-[#ea580c]">
                  Academic Alliances
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white tracking-tight">
                  BM University Partners
                </h2>
                <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed pt-1">
                  Connecting BirthdayMessaging with universities and academic institutions worldwide to foster innovation, student engagement, and technical collaboration.
                </p>
              </div>
            </div>
          </div>

          {/* Region Cards */}
          {regionsLoading ? (
            <div className="text-center py-8 text-neutral-500 text-sm">Loading regions...</div>
          ) : regions.length === 0 ? (
            <div className="text-center py-8 text-neutral-500 text-sm">No university regions available yet.</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {regions.map((region) => (
                <Link
                  key={region.id}
                  to={`/teamhub/partners/university/${region.slug}`}
                  className="group p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 shadow-xs hover:border-[#ea580c]/30 hover:shadow-md transition-all"
                >
                  <div className="flex items-center gap-3 mb-5">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${getRegionColor(region.slug)}`}>
                      <Globe className="w-5 h-5" />
                    </div>
                    <h3 className="text-lg font-extrabold text-neutral-900 dark:text-white uppercase tracking-tight">
                      {region.name}
                    </h3>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                        <Building2 className="w-3.5 h-3.5" />
                        <span>Countries</span>
                      </div>
                      <span className="text-sm font-bold text-neutral-900 dark:text-white">
                        {region.country_count}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                        <GraduationCap className="w-3.5 h-3.5" />
                        <span>Universities</span>
                      </div>
                      <span className="text-sm font-bold text-neutral-900 dark:text-white">
                        {region.university_count}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                        <Users className="w-3.5 h-3.5" />
                        <span>Students</span>
                      </div>
                      <span className="text-sm font-bold text-neutral-900 dark:text-white">
                        {region.student_count?.toLocaleString() ?? 'N/A'}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {/* Explore Link */}
          <Link
            to="/teamhub/partners/university"
            className="group flex items-center justify-between p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 shadow-xs hover:border-[#ea580c]/30 hover:shadow-md transition-all"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#ea580c]/10 text-[#ea580c] flex items-center justify-center">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-neutral-900 dark:text-white">
                  Explore BM University Partners
                </h3>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                  View all university partnerships, programs, and engagement opportunities
                </p>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 text-neutral-400 group-hover:text-[#ea580c] group-hover:translate-x-1 transition-all" />
          </Link>
        </div>
      </div>
    </PageContainer>
  );
};
