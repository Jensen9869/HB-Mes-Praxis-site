import { useState, useEffect, useCallback } from 'react';
import { peopleApi } from '../api/people.api';
import { Person } from '../types/person';

export function usePerson(idOrSlug?: string) {
  const [data, setData] = useState<Person | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPerson = useCallback(async () => {
    if (!idOrSlug) {
      setData(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const person = await peopleApi.getPersonByIdOrSlug(idOrSlug);
      setData(person);
    } catch (err) {
      setError(err instanceof Error ? err.message : `Unable to load member profile`);
    } finally {
      setLoading(false);
    }
  }, [idOrSlug]);

  useEffect(() => {
    fetchPerson();
  }, [fetchPerson]);

  return { data, loading, error, refetch: fetchPerson };
}
