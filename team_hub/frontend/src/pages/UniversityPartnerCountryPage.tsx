import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { usePageTitle } from '../hooks/usePageTitle';
import { Search, X, Filter, ArrowLeft } from 'lucide-react';
import { useUniversityCountry } from '../hooks/useUniversityCountry';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { Hero } from '../components/university-partners/Hero';
import { Stats } from '../components/university-partners/Stats';
import { Grid } from '../components/university-partners/Grid';
import { UniversityCard } from '../components/university-partners/UniversityCard';
import { UniversityDetailModal } from '../components/university-partners/UniversityDetailModal';
import { ErrorState } from '../components/university-partners/ErrorState';
import { EmptyState } from '../components/university-partners/EmptyState';
import { StatsLoading, Skeleton } from '../components/university-partners/Loading';
import type { UniversityPartner } from '../types/universityPartner';

export const UniversityPartnerCountryPage: React.FC = () => {
  const { regionSlug, countrySlug } = useParams<{ regionSlug: string; countrySlug: string }>();
  usePageTitle(countrySlug ? countrySlug.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) : 'Country');
  const navigate = useNavigate();
  const { country, region, universities, loading, error, refetch } = useUniversityCountry(
    regionSlug,
    countrySlug
  );

  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebouncedValue(searchQuery, 350);
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'pending' | 'ended'>('all');
  const [selectedUniversity, setSelectedUniversity] = useState<UniversityPartner | null>(null);

  const breadcrumbs = [
    { label: 'BM University Partners', to: '/teamhub/partners/university' },
    {
      label: region?.name || regionSlug || '',
      to: `/teamhub/partners/university/${regionSlug}`,
    },
    { label: country?.name || countrySlug || '', active: true },
  ];

  const filteredUniversities = useMemo(() => {
    return universities.filter((uni) => {
      if (statusFilter !== 'all' && uni.partnership_status !== statusFilter) {
        return false;
      }
      if (!debouncedSearch.trim()) return true;
      const q = debouncedSearch.toLowerCase().trim();
      return (
        uni.name.toLowerCase().includes(q) ||
        (uni.description && uni.description.toLowerCase().includes(q))
      );
    });
  }, [universities, debouncedSearch, statusFilter]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Hero
          breadcrumbs={breadcrumbs}
          title={countrySlug?.toUpperCase() || ''}
          subtitle="Loading country university directory..."
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
          <StatsLoading />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} className="h-52 rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error || !country || !region) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Hero
          breadcrumbs={breadcrumbs}
          title="Country Not Found"
          subtitle="The requested university country directory could not be located."
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <ErrorState
            message={error || 'Country data could not be retrieved.'}
            onRetry={refetch}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      <Hero
        breadcrumbs={breadcrumbs}
        title={country.name}
        subtitle={
          country.description ||
          `Official collegiate partners and academic institutions affiliated with BirthdayMessaging in ${country.name}.`
        }
        badgeText={`Country: ${country.name} \u00B7 ${region.name}`}
      >
        <button
          type="button"
          onClick={() => navigate(`/teamhub/partners/university/${regionSlug}`)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors focus:ring-2 focus:ring-[#ea580c]"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to {region.name}</span>
        </button>
      </Hero>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <Stats
          countryCount={1}
          universityCount={country.university_count}
          studentCount={country.student_count ?? 0}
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
              placeholder={`Search universities in ${country.name}...`}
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

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <Filter className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'all' | 'active' | 'pending' | 'ended')
              }
              className="w-full sm:w-auto text-sm bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
            >
              <option value="all">All Partnership Statuses</option>
              <option value="active">Active Members</option>
              <option value="pending">Pending Onboarding</option>
              <option value="ended">Past Partnerships</option>
            </select>
          </div>
        </div>

        <section aria-labelledby="country-universities-heading">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2
                id="country-universities-heading"
                className="text-xl font-bold text-slate-900"
              >
                Partner Institutions in {country.name}
              </h2>
              <p className="text-sm text-slate-500 mt-0.5">
                Browse accredited higher education partners with active enterprise student networks
              </p>
            </div>
            <span className="text-xs font-semibold text-slate-600 bg-white px-3 py-1 rounded-full border border-slate-200">
              {filteredUniversities.length}{' '}
              {filteredUniversities.length === 1 ? 'University' : 'Universities'}
            </span>
          </div>

          {filteredUniversities.length > 0 ? (
            <Grid columns={3}>
              {filteredUniversities.map((uni) => (
                <UniversityCard
                  key={uni.id}
                  university={uni}
                  countryName={country.name}
                  onSelect={(selected) => setSelectedUniversity(selected)}
                />
              ))}
            </Grid>
          ) : (
            <EmptyState
              title="No Universities Found"
              description={`No universities in ${country.name} matched your filter criteria.`}
              actionText="Reset Filters"
              onAction={() => {
                setSearchQuery('');
                setStatusFilter('all');
              }}
            />
          )}
        </section>
      </div>

      <UniversityDetailModal
        university={selectedUniversity}
        country={country}
        region={region}
        isOpen={Boolean(selectedUniversity)}
        onClose={() => setSelectedUniversity(null)}
      />
    </div>
  );
};
