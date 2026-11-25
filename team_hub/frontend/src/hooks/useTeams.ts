import { useState, useEffect, useCallback } from 'react';
import { teamsApi } from '../api/teams.api';
import { Team } from '../types/team';

export function useTeams(params?: { is_active?: boolean; search?: string }) {
  const [data, setData] = useState<Team[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTeams = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const teams = await teamsApi.getTeams(params);
      setData(teams);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load teams');
    } finally {
      setLoading(false);
    }
  }, [params?.is_active, params?.search]);

  useEffect(() => {
    fetchTeams();
  }, [fetchTeams]);

  return { data, loading, error, refetch: fetchTeams };
}
