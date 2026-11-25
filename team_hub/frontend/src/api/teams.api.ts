import { apiClient } from './client';
import { API_ENDPOINTS } from './endpoints';
import { Team, TeamDetail } from '../types/team';
import { env } from '../config/env';
import { mockApiAdapter } from './mock/mockAdapter';

export const teamsApi = {
  getTeams: async (params?: { is_active?: boolean; search?: string }): Promise<Team[]> => {
    if (env.USE_MOCK_API) {
      return mockApiAdapter.getTeams(params);
    }
    return apiClient.get<Team[]>(API_ENDPOINTS.TEAMS.LIST, params);
  },

  getTeam: async (slug: string): Promise<TeamDetail> => {
    if (env.USE_MOCK_API) {
      return mockApiAdapter.getTeam(slug);
    }
    return apiClient.get<TeamDetail>(API_ENDPOINTS.TEAMS.DETAIL(slug));
  },

  getTeamBySlug: async (slug: string): Promise<TeamDetail> => {
    return teamsApi.getTeam(slug);
  },

  createTeam: async (data: Partial<Team>): Promise<Team> => {
    if (env.USE_MOCK_API) {
      return mockApiAdapter.createTeam(data);
    }
    return apiClient.post<Team>(API_ENDPOINTS.TEAMS.CREATE, data);
  },

  updateTeam: async (id: string, data: Partial<Team>): Promise<Team> => {
    if (env.USE_MOCK_API) {
      return mockApiAdapter.updateTeam(id, data);
    }
    return apiClient.patch<Team>(API_ENDPOINTS.TEAMS.UPDATE(id), data);
  },

  deleteTeam: async (id: string): Promise<{ id: string }> => {
    if (env.USE_MOCK_API) {
      return mockApiAdapter.deleteTeam(id);
    }
    return apiClient.delete<{ id: string }>(API_ENDPOINTS.TEAMS.DELETE(id));
  },
};
