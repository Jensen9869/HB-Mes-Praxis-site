import { useState, useEffect, useCallback } from 'react';
import { universityPartnersPublicApi } from '../api/universityPartnersPublic.api';
import type { UniversityRegion } from '../types/universityPartner';

export function useUniversityRegions() {
  const [data, setData] = useState<UniversityRegion[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const regions = await universityPartnersPublicApi.getRegions();
      setData(regions);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load university regions');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
}
