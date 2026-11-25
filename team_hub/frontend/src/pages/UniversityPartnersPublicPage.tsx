import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { useUniversityRegions } from '../hooks/useUniversityRegions';
import { usePageTitle } from '../hooks/usePageTitle';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { Hero } from '../components/university-partners/Hero';
import { Stats } from '../components/university-partners/Stats';
import { Grid } from '../components/university-partners/Grid';
import { RegionCard } from '../components/university-partners/RegionCard';
import { ErrorState } from '../components/university-partners/ErrorState';
import { EmptyState } from '../components/university-partners/EmptyState';
import { PageLoading } from '../components/university-partners/Loading';

export const UniversityPartnersPublicPage: React.FC = () => {
  usePageTitle('University Partners');
  const { data: regions, loading, error, refetch } = useUniversityRegions();
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebouncedValue(searchQuery, 350);
  const navigate = useNavigate();

  const breadcrumbs = [{ label: 'BM University Partners', active: true }];

  const globalStats = useMemo(() => {
    if (!regions || regions.length === 0) return null;
    return {
      region_count: regions.length,
      country_count: regions.reduce((sum, r) => sum + r.country_count, 0),
      university_count: regions.reduce((sum, r) => sum + r.university_count, 0),
      student_count: regions.reduce((sum, r) => sum + (r.student_count ?? 0), 0),
    };
  }, [regions]);

  const filteredRegions = useMemo(() => {
    if (!debouncedSearch.trim()) return regions;
    const q = debouncedSearch.toLowerCase().trim();
    return regions.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        (r.description && r.description.toLowerCase().includes(q))
    );
  }, [regions, debouncedSearch]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Hero
          breadcrumbs={breadcrumbs}
          title="BM University Partners"
          subtitle="Connecting BirthdayMessaging with universities and academic institutions worldwide."
        />
        <PageLoading />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Hero
          breadcrumbs={breadcrumbs}
          title="BM University Partners"
          subtitle="Connecting BirthdayMessaging with universities and academic institutions worldwide."
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <ErrorState message={error} onRetry={refetch} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      <Hero
        breadcrumbs={breadcrumbs}
        title="BM University Partners"
        subtitle="Connecting BirthdayMessaging with universities and academic institutions worldwide to foster innovation, student engagement, and technical collaboration."
      >
        <div className="relative w-full sm:w-72">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" aria-hidden="true" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search regions..."
            className="w-full pl-9 pr-8 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#ea580c] focus:border-transparent transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </Hero>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
        {globalStats && (
          <Stats
            regionCount={globalStats.region_count}
            countryCount={globalStats.country_count}
            universityCount={globalStats.university_count}
            studentCount={globalStats.student_count}
          />
        )}

        <section aria-labelledby="regions-heading">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 id="regions-heading" className="text-xl font-bold text-slate-900">
                Partner Regions
              </h2>
              <p className="text-sm text-slate-500 mt-0.5">
                Select a continental region to explore country affiliates and collegiate partners
              </p>
            </div>
            <span className="text-xs font-semibold text-slate-500 bg-white px-3 py-1 rounded-full border border-slate-200">
              {filteredRegions.length} {filteredRegions.length === 1 ? 'Region' : 'Regions'}
            </span>
          </div>

          {filteredRegions.length > 0 ? (
            <Grid columns={3}>
              {filteredRegions.map((region) => (
                <RegionCard
                  key={region.id}
                  region={region}
                  onExplore={(slug) => navigate(`/teamhub/partners/university/${slug}`)}
                />
              ))}
            </Grid>
          ) : (
            <EmptyState
              title="No Matching Regions"
              description={`No regions matched your search '${debouncedSearch}'. Try clearing your filter.`}
              actionText="Clear Search"
              onAction={() => setSearchQuery('')}
              icon={Search}
            />
          )}
        </section>
      </div>
    </div>
  );
};
