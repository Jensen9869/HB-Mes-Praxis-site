import { useState, useEffect, useCallback } from 'react';
import { teamsApi } from '../api/teams.api';
import { TeamDetail } from '../types/team';

export function useTeam(slug?: string) {
  const [data, setData] = useState<TeamDetail | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTeam = useCallback(async () => {
    if (!slug) {
      setData(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const team = await teamsApi.getTeamBySlug(slug);
      setData(team);
    } catch (err) {
      setError(err instanceof Error ? err.message : `Unable to load team "${slug}"`);
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    fetchTeam();
  }, [fetchTeam]);

  return { data, loading, error, refetch: fetchTeam };
}
