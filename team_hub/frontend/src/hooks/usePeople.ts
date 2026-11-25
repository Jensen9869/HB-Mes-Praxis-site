import { useState, useEffect, useCallback, useRef } from 'react';
import { peopleApi, GetPeopleParams } from '../api/people.api';
import { Person } from '../types/person';
import { PaginationMeta } from '../types/api';

export function usePeople(params?: GetPeopleParams) {
  const [data, setData] = useState<Person[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: params?.page || 1,
    pageSize: params?.limit || 20,
    total: 0,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  });
  const requestIdRef = useRef(0);

  const serializedParams = JSON.stringify(params || {});

  const fetchPeople = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    setLoading(true);
    setError(null);
    try {
      const parsedParams: GetPeopleParams = JSON.parse(serializedParams);
      const res = await peopleApi.getPeoplePaginated(parsedParams);
      if (requestId !== requestIdRef.current) return;
      setData(res.data);

      const total = res.total;
      const page = res.page || 1;
      const pageSize = res.pageSize || total || 1;
      const totalPages = Math.ceil(total / pageSize) || 1;

      setPagination({
        page,
        pageSize,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      });
    } catch (err) {
      if (requestId !== requestIdRef.current) return;
      setError(err instanceof Error ? err.message : 'Unable to load members');
    } finally {
      if (requestId === requestIdRef.current) setLoading(false);
    }
  }, [serializedParams]);

  useEffect(() => {
    fetchPeople();
    return () => {
      requestIdRef.current++;
    };
  }, [fetchPeople]);

  return {
    data,
    loading,
    error,
    pagination,
    refetch: fetchPeople,
  };
}