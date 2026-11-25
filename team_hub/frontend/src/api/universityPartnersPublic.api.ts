import { apiClient } from './client';
import { mockApiAdapter } from './mock/mockAdapter';
import { env } from '../config/env';
import { API_ENDPOINTS } from './endpoints';
import type { UniversityRegion, UniversityCountry, UniversityPartner } from '../types/universityPartner';

export const universityPartnersPublicApi = {
  getRegions: async (): Promise<UniversityRegion[]> => {
    if (env.USE_MOCK_API) return mockApiAdapter.getPublicRegions();
    return apiClient.get<UniversityRegion[]>(API_ENDPOINTS.UNIVERSITY_PARTNERS_PUBLIC.REGIONS);
  },

  getRegion: async (slug: string): Promise<UniversityRegion & { countries: UniversityCountry[] }> => {
    if (env.USE_MOCK_API) return mockApiAdapter.getPublicRegion(slug);
    return apiClient.get<UniversityRegion & { countries: UniversityCountry[] }>(
      API_ENDPOINTS.UNIVERSITY_PARTNERS_PUBLIC.REGION_DETAIL(slug),
    );
  },

  getCountry: async (regionSlug: string, countrySlug: string): Promise<UniversityCountry & { universities: UniversityPartner[] }> => {
    if (env.USE_MOCK_API) return mockApiAdapter.getPublicCountry(regionSlug, countrySlug);
    return apiClient.get<UniversityCountry & { universities: UniversityPartner[] }>(
      API_ENDPOINTS.UNIVERSITY_PARTNERS_PUBLIC.COUNTRY_DETAIL(regionSlug, countrySlug),
    );
  },

  getUniversity: async (regionSlug: string, countrySlug: string, universitySlug: string): Promise<UniversityPartner> => {
    if (env.USE_MOCK_API) {
      const country = await mockApiAdapter.getPublicCountry(regionSlug, countrySlug);
      const uni = country.universities.find((u) => u.slug === universitySlug);
      if (!uni) throw new Error('University not found');
      return uni;
    }
    return apiClient.get<UniversityPartner>(
      API_ENDPOINTS.UNIVERSITY_PARTNERS_PUBLIC.UNIVERSITY_DETAIL(regionSlug, countrySlug, universitySlug),
    );
  },
};
