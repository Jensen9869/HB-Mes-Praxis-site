import { apiClient } from './client';
import { API_ENDPOINTS } from './endpoints';
import { AlumniDirectory, Person, PersonFormData } from '../types/person';
import { DashboardStats } from '../types/api';
import { env } from '../config/env';
import { mockApiAdapter } from './mock/mockAdapter';

export interface GetPeopleParams {
  search?: string;
  team_id?: string;
  team_slug?: string;
  group_id?: string;
  category?: string;
  is_active?: boolean;
  page?: number;
  limit?: number;
}

export interface GetPeopleResponse {
  data: Person[];
  total: number;
  page?: number;
  pageSize?: number;
}

export interface RestorePersonPayload {
  team_id: string;
  group_id?: string | null;
  category: string;
  start_date?: string | null;
  expected_end_date?: string | null;
}

export interface Engagement {
  id: number;
  person_id: number;
  team_id: number | null;
  group_id: number | null;
  category_id: number | null;
  start_date: string | null;
  expected_end_date: string | null;
  completion_date: string | null;
  alumni_since: string | null;
  former_team_id: number | null;
  former_group_id: number | null;
  lifecycle_state: string;
  lifecycle_reason: string | null;
  created_at: string;
}

export const peopleApi = {
  getPeople: async (params?: GetPeopleParams): Promise<Person[]> => {
    if (env.USE_MOCK_API) {
      const res = await mockApiAdapter.getPeople(params);
      return res.data;
    }
    const response = await apiClient.get<Person[] | { data: Person[]; total: number }>(
      API_ENDPOINTS.PEOPLE.LIST,
      params as Record<string, string | number | boolean | undefined>
    );
    if (Array.isArray(response)) {
      return response;
    }
    return response.data || [];
  },

  getAlumniGrouped: async (): Promise<AlumniDirectory> => {
    if (env.USE_MOCK_API) {
      return mockApiAdapter.getAlumniGrouped();
    }
    return apiClient.get<AlumniDirectory>(API_ENDPOINTS.ALUMNI);
  },

  getPeoplePaginated: async (params?: GetPeopleParams): Promise<GetPeopleResponse> => {
    if (env.USE_MOCK_API) {
      return mockApiAdapter.getPeople(params);
    }
    const response = await apiClient.get<{ data: Person[]; total: number; page?: number; pageSize?: number }>(
      API_ENDPOINTS.PEOPLE.LIST,
      params as Record<string, string | number | boolean | undefined>
    );
    if (Array.isArray(response)) {
      return {
        data: response,
        total: response.length,
        page: params?.page || 1,
        pageSize: params?.limit || response.length,
      };
    }
    return response;
  },

  getPerson: async (idOrSlug: string): Promise<Person> => {
    if (env.USE_MOCK_API) {
      return mockApiAdapter.getPerson(idOrSlug);
    }
    return apiClient.get<Person>(API_ENDPOINTS.PEOPLE.DETAIL(idOrSlug));
  },

  getPersonByIdOrSlug: async (idOrSlug: string): Promise<Person> => {
    return peopleApi.getPerson(idOrSlug);
  },

  createPerson: async (data: PersonFormData): Promise<Person> => {
    if (env.USE_MOCK_API) {
      return mockApiAdapter.createPerson(data);
    }
    return apiClient.post<Person>(API_ENDPOINTS.PEOPLE.CREATE, data);
  },

  updatePerson: async (id: string, data: Partial<PersonFormData>): Promise<Person> => {
    if (env.USE_MOCK_API) {
      return mockApiAdapter.updatePerson(id, data);
    }
    return apiClient.patch<Person>(API_ENDPOINTS.PEOPLE.UPDATE(id), data);
  },

  deletePerson: async (id: string): Promise<{ id: string }> => {
    if (env.USE_MOCK_API) {
      return mockApiAdapter.deletePerson(id);
    }
    return apiClient.delete<{ id: string }>(API_ENDPOINTS.PEOPLE.DELETE(id));
  },

  getStats: async (): Promise<DashboardStats> => {
    if (env.USE_MOCK_API) {
      return mockApiAdapter.getStats();
    }
    return apiClient.get<DashboardStats>(API_ENDPOINTS.STATS);
  },

  restorePerson: async (id: string, data: RestorePersonPayload): Promise<Person> => {
    if (env.USE_MOCK_API) {
      return (mockApiAdapter as any).restorePerson
        ? (mockApiAdapter as any).restorePerson(id, data)
        : mockApiAdapter.updatePerson(id, {
            team_id: data.team_id,
            group_id: data.group_id || '',
            category: data.category as any,
          } as any);
    }
    return apiClient.post<Person>(API_ENDPOINTS.PEOPLE.RESTORE(id), data as any);
  },

  startNewEngagement: async (id: string, data: RestorePersonPayload): Promise<Person> => {
    if (env.USE_MOCK_API) {
      return (mockApiAdapter as any).startNewEngagement
        ? (mockApiAdapter as any).startNewEngagement(id, data)
        : mockApiAdapter.updatePerson(id, {
            team_id: data.team_id,
            group_id: data.group_id || '',
            category: data.category as any,
          } as any);
    }
    return apiClient.post<Person>(API_ENDPOINTS.PEOPLE.NEW_ENGAGEMENT(id), data as any);
  },

  getEngagements: async (id: string): Promise<Engagement[]> => {
    if (env.USE_MOCK_API) {
      return (mockApiAdapter as any).getEngagements ? (mockApiAdapter as any).getEngagements(id) : [];
    }
    return apiClient.get<Engagement[]>(API_ENDPOINTS.PEOPLE.ENGAGEMENTS(id));
  },

  completeEngagement: async (id: string, data: { continues_with_bm?: boolean; completion_date?: string }): Promise<Person> => {
    if (env.USE_MOCK_API) {
      return mockApiAdapter.updatePerson(id, { category: 'alumni' as any } as any);
    }
    return apiClient.post<Person>(API_ENDPOINTS.PEOPLE.COMPLETE_ENGAGEMENT(id), data as any);
  },
};
