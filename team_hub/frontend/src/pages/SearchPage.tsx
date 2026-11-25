import React, { useState } from 'react';
import { usePageTitle } from '../hooks/usePageTitle';
import { PageContainer } from '../components/layout/PageContainer';
import { SearchBar } from '../components/search/SearchBar';
import { SearchFilters } from '../components/search/SearchFilters';
import { SearchResults } from '../components/search/SearchResults';
import { Breadcrumbs } from '../components/navigation/Breadcrumbs';
import { useSearch } from '../hooks/useSearch';
import { Search, Sparkles } from 'lucide-react';

export const SearchPage: React.FC = () => {
  usePageTitle('Search');
  const [queryInput, setQueryInput] = useState('');
  const [selectedCat, setSelectedCat] = useState('');

  const { results, loading } = useSearch(queryInput, selectedCat);

  const categories = [
    { key: 'associates', name: 'Associates' },
    { key: 'alumni', name: 'Alumni' },
    { key: 'partners', name: 'Partners' },
    { key: 'founders', name: 'Founders' },
  ];

  return (
    <PageContainer>
      <div className="space-y-8 pb-16">
        <Breadcrumbs items={[{ label: 'TeamHub', path: '/teamhub' }, { label: 'Search Members' }]} />

        {/* Search Header Banner */}
        <div className="space-y-4 text-center max-w-2xl mx-auto pt-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-500/10 text-[#ea580c] text-xs font-bold uppercase tracking-wider">
            <Search className="w-3.5 h-3.5" />
            <span>Search &amp; Discovery</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 dark:text-white tracking-tight">
            BM TeamHub Search
          </h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
            Quickly locate team members, project leads, engineering groups, or partners across the BirthdayMessaging organization.
          </p>
        </div>

        {/* Search Controls */}
        <div className="max-w-3xl mx-auto space-y-4">
          <SearchBar
            value={queryInput}
            onChange={setQueryInput}
            onClear={() => setQueryInput('')}
            placeholder="Search by first name, last name, role, team, or group..."
            autoFocus
          />

          <div className="flex justify-center">
            <SearchFilters
              selectedCategory={selectedCat}
              onSelectCategory={setSelectedCat}
              categories={categories}
            />
          </div>
        </div>

        {/* Results Container */}
        <div className="pt-4">
          <SearchResults
            results={results}
            loading={loading}
            query={queryInput}
          />
        </div>
      </div>
    </PageContainer>
  );
};
