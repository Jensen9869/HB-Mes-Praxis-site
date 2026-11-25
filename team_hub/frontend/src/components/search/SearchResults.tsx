import React from 'react';
import { Person } from '../../types/person';
import { PersonGrid } from '../people/PersonGrid';
import { Spinner } from '../ui/Spinner';

export interface SearchResultsProps {
  results: Person[];
  loading: boolean;
  query: string;
}

export const SearchResults: React.FC<SearchResultsProps> = ({
  results,
  loading,
  query,
}) => {
  if (loading) {
    return <Spinner label="Searching members..." className="py-12" />;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs text-neutral-500 pb-2 border-b border-neutral-200 dark:border-neutral-800">
        <span>
          {results.length} {results.length === 1 ? 'result' : 'results'}{' '}
          {query ? `for "${query}"` : 'in TeamHub'}
        </span>
      </div>

      <PersonGrid
        people={results}
        emptyTitle="No matching results"
        emptyDescription={
          query
            ? `We couldn't find any team member or record matching "${query}". Try searching with a different name, team, or role.`
            : 'Start typing in the search bar above to look up TeamHub members.'
        }
        columns={3}
      />
    </div>
  );
};
