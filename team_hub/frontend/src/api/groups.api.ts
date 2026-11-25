import { apiClient } from './client';
import { API_ENDPOINTS } from './endpoints';
import { Group } from '../types/group';
import { env } from '../config/env';
import { mockApiAdapter } from './mock/mockAdapter';

export const groupsApi = {
  getGroups: async (params?: { team_id?: string; is_active?: boolean }): Promise<Group[]> => {
    if (env.USE_MOCK_API) {
      return mockApiAdapter.getGroups(params);
    }
    return apiClient.get<Group[]>(API_ENDPOINTS.GROUPS.LIST, params);
  },

  getGroup: async (idOrSlug: string): Promise<Group> => {
    if (env.USE_MOCK_API) {
      return mockApiAdapter.getGroup(idOrSlug);
    }
    return apiClient.get<Group>(API_ENDPOINTS.GROUPS.DETAIL(idOrSlug));
  },

  createGroup: async (data: Partial<Group>): Promise<Group> => {
    if (env.USE_MOCK_API) {
      return mockApiAdapter.createGroup(data);
    }
    return apiClient.post<Group>(API_ENDPOINTS.GROUPS.CREATE, data);
  },

  updateGroup: async (id: string, data: Partial<Group>): Promise<Group> => {
    if (env.USE_MOCK_API) {
      return mockApiAdapter.updateGroup(id, data);
    }
    return apiClient.patch<Group>(API_ENDPOINTS.GROUPS.UPDATE(id), data);
  },

  deleteGroup: async (id: string): Promise<{ id: string }> => {
    if (env.USE_MOCK_API) {
      return mockApiAdapter.deleteGroup(id);
    }
    return apiClient.delete<{ id: string }>(API_ENDPOINTS.GROUPS.DELETE(id));
  },
};
