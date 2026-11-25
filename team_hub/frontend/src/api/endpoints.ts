/**
 * Centralized API Endpoint Definitions
 */

export const API_ENDPOINTS = {
  // Direct strings & functions
  teams: '/teams',
  teamBySlug: (slug: string) => `/teams/${slug}`,
  groups: '/groups',
  groupBySlug: (id: string) => `/groups/${id}`,
  people: '/people',
  personByIdOrSlug: (idOrSlug: string) => `/people/${idOrSlug}`,
  alumni: '/alumni',
  categories: '/categories',
  categoryBySlug: (slug: string) => `/categories/${slug}`,
  media: '/media',
  webhooks: '/webhooks/people',
  health: '/health',
  stats: '/stats',

  // Structured namespace maps for production ApiClient
  TEAMS: {
    LIST: '/teams',
    CREATE: '/teams',
    DETAIL: (slug: string) => `/teams/${slug}`,
    UPDATE: (id: string) => `/teams/${id}`,
    DELETE: (id: string) => `/teams/${id}`,
  },
  GROUPS: {
    LIST: '/groups',
    CREATE: '/groups',
    DETAIL: (id: string) => `/groups/${id}`,
    UPDATE: (id: string) => `/groups/${id}`,
    DELETE: (id: string) => `/groups/${id}`,
  },
  PEOPLE: {
    LIST: '/people',
    CREATE: '/people',
    DETAIL: (idOrSlug: string) => `/people/${idOrSlug}`,
    UPDATE: (id: string) => `/people/${id}`,
    DELETE: (id: string) => `/people/${id}`,
    RESTORE: (id: string) => `/people/${id}/restore`,
    NEW_ENGAGEMENT: (id: string) => `/people/${id}/new-engagement`,
    ENGAGEMENTS: (id: string) => `/people/${id}/engagements`,
    COMPLETE_ENGAGEMENT: (id: string) => `/people/${id}/complete-engagement`,
  },
  ALUMNI: '/alumni',
  CATEGORIES: {
    LIST: '/categories',
    DETAIL: (slug: string) => `/categories/${slug}`,
  },
  MEDIA: {
    UPLOAD: '/media',
    DETAIL: (id: string) => `/media/${id}`,
    DELETE: (id: string) => `/media/${id}`,
  },
  STATS: '/stats',
  HEALTH: '/health',
  WEBHOOKS: '/webhooks/people',

  UNIVERSITY_PARTNERS_PUBLIC: {
    REGIONS: '/university-partners',
    REGION_DETAIL: (slug: string) => `/university-partners/regions/${slug}`,
    COUNTRY_DETAIL: (regionSlug: string, countrySlug: string) =>
      `/university-partners/regions/${regionSlug}/countries/${countrySlug}`,
    UNIVERSITY_DETAIL: (regionSlug: string, countrySlug: string, uniSlug: string) =>
      `/university-partners/regions/${regionSlug}/countries/${countrySlug}/universities/${uniSlug}`,
  },

  UNIVERSITY_REGIONS: {
    LIST: '/university-partners/admin/regions',
    CREATE: '/university-partners/admin/regions',
    UPDATE: (id: string) => `/university-partners/admin/regions/${id}`,
    ACTIVATE: (id: string) => `/university-partners/admin/regions/${id}/activate`,
    DEACTIVATE: (id: string) => `/university-partners/admin/regions/${id}/deactivate`,
  },
  UNIVERSITY_COUNTRIES: {
    LIST: '/university-partners/admin/countries',
    CREATE: '/university-partners/admin/countries',
    UPDATE: (id: string) => `/university-partners/admin/countries/${id}`,
    ACTIVATE: (id: string) => `/university-partners/admin/countries/${id}/activate`,
    DEACTIVATE: (id: string) => `/university-partners/admin/countries/${id}/deactivate`,
  },
  UNIVERSITY_PARTNERS: {
    LIST: '/university-partners/admin/universities',
    CREATE: '/university-partners/admin/universities',
    UPDATE: (id: string) => `/university-partners/admin/universities/${id}`,
    PUBLISH: (id: string) => `/university-partners/admin/universities/${id}/publish`,
    UNPUBLISH: (id: string) => `/university-partners/admin/universities/${id}/unpublish`,
    ACTIVATE: (id: string) => `/university-partners/admin/universities/${id}/activate`,
    DEACTIVATE: (id: string) => `/university-partners/admin/universities/${id}/deactivate`,
  },
};
