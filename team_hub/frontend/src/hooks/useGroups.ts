import { useState, useEffect, useCallback } from 'react';
import { groupsApi } from '../api/groups.api';
import { Group } from '../types/group';

export function useGroups(params?: { team_id?: string; is_active?: boolean }) {
  const [data, setData] = useState<Group[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchGroups = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const groups = await groupsApi.getGroups(params);
      setData(groups);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load groups');
    } finally {
      setLoading(false);
    }
  }, [params?.team_id, params?.is_active]);

  useEffect(() => {
    fetchGroups();
  }, [fetchGroups]);

  return { data, loading, error, refetch: fetchGroups };
}
