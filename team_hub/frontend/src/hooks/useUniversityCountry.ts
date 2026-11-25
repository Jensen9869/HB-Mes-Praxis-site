import { useState, useEffect, useCallback } from 'react';
import { universityPartnersPublicApi } from '../api/universityPartnersPublic.api';
import type { UniversityCountry, UniversityPartner, UniversityRegion } from '../types/universityPartner';

export function useUniversityCountry(regionSlug?: string, countrySlug?: string) {
  const [data, setData] = useState<(UniversityCountry & { universities: UniversityPartner[] }) | null>(null);
  const [region, setRegion] = useState<UniversityRegion | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCountry = useCallback(async () => {
    if (!regionSlug || !countrySlug) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      setError(null);
      const response = await universityPartnersPublicApi.getCountry(regionSlug, countrySlug);
      setData(response);

      const regionData = await universityPartnersPublicApi.getRegion(regionSlug);
      setRegion(regionData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load this country data.');
    } finally {
      setLoading(false);
    }
  }, [regionSlug, countrySlug]);

  useEffect(() => {
    fetchCountry();
  }, [fetchCountry]);

  return {
    country: data,
    region,
    universities: data?.universities ?? [],
    loading,
    error,
    refetch: fetchCountry,
  };
}
