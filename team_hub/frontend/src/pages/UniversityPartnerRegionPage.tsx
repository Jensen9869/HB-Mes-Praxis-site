import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { usePageTitle } from '../hooks/usePageTitle';
import { Search, X, LayoutGrid, List, ArrowLeft } from 'lucide-react';
import { useUniversityRegion } from '../hooks/useUniversityRegion';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { Hero } from '../components/university-partners/Hero';
import { Stats } from '../components/university-partners/Stats';
import { Grid } from '../components/university-partners/Grid';
import { CountryCard } from '../components/university-partners/CountryCard';
import { CountrySection } from '../components/university-partners/CountrySection';
import { UniversityDetailModal } from '../components/university-partners/UniversityDetailModal';
import { ErrorState } from '../components/university-partners/ErrorState';
import { EmptyState } from '../components/university-partners/EmptyState';
import { StatsLoading, Skeleton } from '../components/university-partners/Loading';
import type { UniversityPartner, UniversityCountry } from '../types/universityPartner';

export const UniversityPartnerRegionPage: React.FC = () => {
  const { regionSlug } = useParams<{ regionSlug: string }>();
  usePageTitle(regionSlug ? regionSlug.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) : 'Region');
  const { countrySlug } = useParams<{ countrySlug?: string }>();
  const navigate = useNavigate();
  const { region, countries, loading, error, refetch } = useUniversityRegion(regionSlug);
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebouncedValue(searchQuery, 350);
  const [selectedUniversity, setSelectedUniversity] = useState<UniversityPartner | null>(null);
  const [selectedCountryForModal, setSelectedCountryForModal] = useState<UniversityCountry | null>(null);
  const [viewMode, setViewMode] = useState<'countries' | 'expanded'>('countries');

  const breadcrumbs = [
    { label: 'BM University Partners', to: '/teamhub/partners/university' },
    { label: region?.name || regionSlug || '', active: true },
  ];

  const handleSelectUniversity = (uni: UniversityPartner) => {
    const parentCountry = countries.find((c) => c.id === uni.country_id) || null;
    setSelectedCountryForModal(parentCountry);
    setSelectedUniversity(uni);
  };

  const filteredCountries = useMemo(() => {
    if (!debouncedSearch.trim()) return countries;
    const q = debouncedSearch.toLowerCase().trim();
    return countries.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.description && c.description.toLowerCase().includes(q))
    );
  }, [countries, debouncedSearch]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Hero
          breadcrumbs={breadcrumbs}
          title={regionSlug?.toUpperCase() || ''}
          subtitle="Loading regional university directory..."
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
          <StatsLoading />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-56 rounded-2xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error || !region) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Hero
          breadcrumbs={breadcrumbs}
          title="Region Not Found"
          subtitle="The requested university partner region could not be retrieved."
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <ErrorState message={error || 'Region not found.'} onRetry={refetch} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      <Hero
        breadcrumbs={breadcrumbs}
        title={region.name}
        subtitle={
          region.description ||
          `Active university partnerships, academic faculties, and collegiate alliances across ${region.name}.`
        }
        badgeText={`Region: ${region.name}`}
      >
        <button
          type="button"
          onClick={() => navigate('/teamhub/partners/university')}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors focus:ring-2 focus:ring-[#ea580c]"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>All Regions</span>
        </button>
      </Hero>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <Stats
          countryCount={region.country_count}
          universityCount={region.university_count}
          studentCount={region.student_count ?? 0}
        />

        <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs">
          <div className="relative w-full sm:w-80">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" aria-hidden="true" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search countries or universities..."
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

          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg border border-slate-200 p-0.5 bg-slate-50">
              <button
                type="button"
                onClick={() => setViewMode('countries')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                  viewMode === 'countries'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Countries</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('expanded')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                  viewMode === 'expanded'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <List className="w-3.5 h-3.5" aria-hidden="true" />
                <span>All Universities</span>
              </button>
            </div>
          </div>
        </div>

        {filteredCountries.length > 0 ? (
          viewMode === 'countries' ? (
            <section aria-labelledby="countries-grid-heading">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 id="countries-grid-heading" className="text-xl font-bold text-slate-900">
                    Countries in {region.name}
                  </h2>
                  <p className="text-sm text-slate-500 mt-0.5">
                    Select a country to view accredited partner institutions and campus affiliates
                  </p>
                </div>
                <span className="text-xs font-semibold text-slate-600 bg-white px-3 py-1 rounded-full border border-slate-200">
                  {filteredCountries.length}{' '}
                  {filteredCountries.length === 1 ? 'Country' : 'Countries'}
                </span>
              </div>

              <Grid columns={3}>
                {filteredCountries.map((country) => (
                  <CountryCard
                    key={country.id}
                    country={country}
                    onExplore={(countrySlug) =>
                      navigate(`/teamhub/partners/university/${regionSlug}/${countrySlug}`)
                    }
                  />
                ))}
              </Grid>
            </section>
          ) : (
            <div className="space-y-8">
              {filteredCountries.map((country) => (
                <CountrySection
                  key={country.id}
                  country={country}
                  universities={[]}
                  onSelectUniversity={handleSelectUniversity}
                />
              ))}
            </div>
          )
        ) : (
          <EmptyState
            title="No Results Found"
            description="No countries or university partners matched your filter criteria."
            actionText="Reset Filters"
            onAction={() => setSearchQuery('')}
          />
        )}
      </div>

      <UniversityDetailModal
        university={selectedUniversity}
        country={selectedCountryForModal}
        region={region}
        isOpen={Boolean(selectedUniversity)}
        onClose={() => setSelectedUniversity(null)}
      />
    </div>
  );
};
