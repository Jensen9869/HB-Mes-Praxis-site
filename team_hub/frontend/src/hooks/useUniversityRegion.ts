import { useState, useEffect, useCallback } from 'react';
import { universityPartnersPublicApi } from '../api/universityPartnersPublic.api';
import type { UniversityRegion, UniversityCountry } from '../types/universityPartner';

export function useUniversityRegion(regionSlug?: string) {
  const [data, setData] = useState<(UniversityRegion & { countries: UniversityCountry[] }) | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRegion = useCallback(async () => {
    if (!regionSlug) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      setError(null);
      const response = await universityPartnersPublicApi.getRegion(regionSlug);
      setData(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load this university region.');
    } finally {
      setLoading(false);
    }
  }, [regionSlug]);

  useEffect(() => {
    fetchRegion();
  }, [fetchRegion]);

  return {
    region: data,
    countries: data?.countries ?? [],
    loading,
    error,
    refetch: fetchRegion,
  };
}
