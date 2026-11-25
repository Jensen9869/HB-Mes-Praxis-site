import { apiClient } from './client';
import { API_ENDPOINTS } from './endpoints';
import { Category } from '../types/category';
import { env } from '../config/env';
import { mockApiAdapter } from './mock/mockAdapter';

export const categoriesApi = {
  getCategories: async (): Promise<Category[]> => {
    if (env.USE_MOCK_API) {
      return mockApiAdapter.getCategories();
    }
    return apiClient.get<Category[]>(API_ENDPOINTS.CATEGORIES.LIST);
  },

  getCategory: async (slug: string): Promise<Category> => {
    if (env.USE_MOCK_API) {
      return mockApiAdapter.getCategory(slug);
    }
    return apiClient.get<Category>(API_ENDPOINTS.CATEGORIES.DETAIL(slug));
  },
};
