import { useState, useEffect, useCallback, useRef } from 'react';
import { peopleApi } from '../api/people.api';
import { Person } from '../types/person';

const SEARCH_DEBOUNCE_MS = 250;

export function useSearch(query: string = '', category: string = '') {
  const [results, setResults] = useState<Person[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const requestIdRef = useRef(0);

  const executeSearch = useCallback(async (q: string, cat: string) => {
    const requestId = ++requestIdRef.current;
    setLoading(true);
    setError(null);
    try {
      const data = await peopleApi.getPeople({
        search: q.trim() || undefined,
        category: cat || undefined,
        is_active: true,
      });
      if (requestId !== requestIdRef.current) return;
      setResults(data);
    } catch (err) {
      if (requestId !== requestIdRef.current) return;
      setError(err instanceof Error ? err.message : 'Failed to search members');
    } finally {
      if (requestId === requestIdRef.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      executeSearch(query, category);
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      clearTimeout(timer);
      requestIdRef.current++;
    };
  }, [query, category, executeSearch]);

  return {
    query,
    category,
    results,
    loading,
    error,
    refresh: () => executeSearch(query, category),
  };
}