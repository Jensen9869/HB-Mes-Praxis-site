import { apiClient } from './client';
import { mockApiAdapter } from './mock/mockAdapter';
import { env } from '../config/env';
import { API_ENDPOINTS } from './endpoints';
import type { UniversityRegion, UniversityCountry, UniversityPartner } from '../types/universityPartner';

export const universityPartnersApi = {
  // Regions
  getRegions: async (params?: Record<string, string>): Promise<UniversityRegion[]> => {
    if (env.USE_MOCK_API) return mockApiAdapter.getAdminRegions();
    return apiClient.get<UniversityRegion[]>(API_ENDPOINTS.UNIVERSITY_REGIONS.LIST, params);
  },
  createRegion: async (data: Partial<UniversityRegion>): Promise<UniversityRegion> => {
    if (env.USE_MOCK_API) return mockApiAdapter.createUniRegion(data as Record<string, unknown>);
    return apiClient.post<UniversityRegion>(API_ENDPOINTS.UNIVERSITY_REGIONS.CREATE, data);
  },
  updateRegion: async (id: string, data: Partial<UniversityRegion>): Promise<UniversityRegion> => {
    if (env.USE_MOCK_API) return mockApiAdapter.updateUniRegion(Number(id), data as Record<string, unknown>);
    return apiClient.patch<UniversityRegion>(API_ENDPOINTS.UNIVERSITY_REGIONS.UPDATE(id), data);
  },
  activateRegion: async (id: string): Promise<UniversityRegion> => {
    if (env.USE_MOCK_API) return mockApiAdapter.updateUniRegion(Number(id), { is_active: true });
    return apiClient.post<UniversityRegion>(API_ENDPOINTS.UNIVERSITY_REGIONS.ACTIVATE(id));
  },
  deactivateRegion: async (id: string): Promise<UniversityRegion> => {
    if (env.USE_MOCK_API) return mockApiAdapter.updateUniRegion(Number(id), { is_active: false });
    return apiClient.post<UniversityRegion>(API_ENDPOINTS.UNIVERSITY_REGIONS.DEACTIVATE(id));
  },

  // Countries
  getCountries: async (params?: Record<string, string>): Promise<UniversityCountry[]> => {
    if (env.USE_MOCK_API) {
      const regionId = params?.region_id ? Number(params.region_id) : undefined;
      return mockApiAdapter.getAdminCountries(regionId);
    }
    return apiClient.get<UniversityCountry[]>(API_ENDPOINTS.UNIVERSITY_COUNTRIES.LIST, params);
  },
  createCountry: async (data: Partial<UniversityCountry>): Promise<UniversityCountry> => {
    if (env.USE_MOCK_API) return mockApiAdapter.createUniCountry(data as Record<string, unknown>);
    return apiClient.post<UniversityCountry>(API_ENDPOINTS.UNIVERSITY_COUNTRIES.CREATE, data);
  },
  updateCountry: async (id: string, data: Partial<UniversityCountry>): Promise<UniversityCountry> => {
    if (env.USE_MOCK_API) return mockApiAdapter.updateUniCountry(Number(id), data as Record<string, unknown>);
    return apiClient.patch<UniversityCountry>(API_ENDPOINTS.UNIVERSITY_COUNTRIES.UPDATE(id), data);
  },
  activateCountry: async (id: string): Promise<UniversityCountry> => {
    if (env.USE_MOCK_API) return mockApiAdapter.updateUniCountry(Number(id), { is_active: true });
    return apiClient.post<UniversityCountry>(API_ENDPOINTS.UNIVERSITY_COUNTRIES.ACTIVATE(id));
  },
  deactivateCountry: async (id: string): Promise<UniversityCountry> => {
    if (env.USE_MOCK_API) return mockApiAdapter.updateUniCountry(Number(id), { is_active: false });
    return apiClient.post<UniversityCountry>(API_ENDPOINTS.UNIVERSITY_COUNTRIES.DEACTIVATE(id));
  },

  // Universities
  getUniversities: async (params?: Record<string, string>): Promise<UniversityPartner[]> => {
    if (env.USE_MOCK_API) {
      const countryId = params?.country_id ? Number(params.country_id) : undefined;
      return mockApiAdapter.getAdminUniversities(countryId);
    }
    return apiClient.get<UniversityPartner[]>(API_ENDPOINTS.UNIVERSITY_PARTNERS.LIST, params);
  },
  createUniversity: async (data: Partial<UniversityPartner>): Promise<UniversityPartner> => {
    if (env.USE_MOCK_API) return mockApiAdapter.createUniPartner(data as Record<string, unknown>);
    return apiClient.post<UniversityPartner>(API_ENDPOINTS.UNIVERSITY_PARTNERS.CREATE, data);
  },
  updateUniversity: async (id: string, data: Partial<UniversityPartner>): Promise<UniversityPartner> => {
    if (env.USE_MOCK_API) return mockApiAdapter.updateUniPartner(Number(id), data as Record<string, unknown>);
    return apiClient.patch<UniversityPartner>(API_ENDPOINTS.UNIVERSITY_PARTNERS.UPDATE(id), data);
  },
  publishUniversity: async (id: string): Promise<UniversityPartner> => {
    if (env.USE_MOCK_API) return mockApiAdapter.updateUniPartner(Number(id), { public_visible: true });
    return apiClient.post<UniversityPartner>(API_ENDPOINTS.UNIVERSITY_PARTNERS.PUBLISH(id));
  },
  unpublishUniversity: async (id: string): Promise<UniversityPartner> => {
    if (env.USE_MOCK_API) return mockApiAdapter.updateUniPartner(Number(id), { public_visible: false });
    return apiClient.post<UniversityPartner>(API_ENDPOINTS.UNIVERSITY_PARTNERS.UNPUBLISH(id));
  },
  activateUniversity: async (id: string): Promise<UniversityPartner> => {
    if (env.USE_MOCK_API) return mockApiAdapter.updateUniPartner(Number(id), { is_active: true });
    return apiClient.post<UniversityPartner>(API_ENDPOINTS.UNIVERSITY_PARTNERS.ACTIVATE(id));
  },
  deactivateUniversity: async (id: string): Promise<UniversityPartner> => {
    if (env.USE_MOCK_API) return mockApiAdapter.updateUniPartner(Number(id), { is_active: false });
    return apiClient.post<UniversityPartner>(API_ENDPOINTS.UNIVERSITY_PARTNERS.DEACTIVATE(id));
  },
};
