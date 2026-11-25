import { useState, useEffect, useCallback } from 'react';
import { categoriesApi } from '../api/categories.api';
import { Category } from '../types/category';

export function useCategories() {
  const [data, setData] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const categories = await categoriesApi.getCategories();
      setData(categories);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load organizational categories');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  return { data, loading, error, refetch: fetchCategories };
}
