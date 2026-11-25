import type { PaginationMeta } from '../../shared/utils/pagination.js';

// ---------------------------------------------------------------------------
// Wire types (public API responses)
// ---------------------------------------------------------------------------

export interface UniversityRegionWire {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  display_order: number;
  is_active: boolean;
  public_visible: boolean;
  country_count: number;
  university_count: number;
  student_count: number | null;
  created_at: string;
  updated_at: string;
}

export interface UniversityCountryWire {
  id: number;
  region_id: number;
  region_name: string | null;
  region_slug: string | null;
  name: string;
  slug: string;
  iso2: string | null;
  iso3: string | null;
  description: string | null;
  display_order: number;
  is_active: boolean;
  public_visible: boolean;
  university_count: number;
  student_count: number | null;
  created_at: string;
  updated_at: string;
}

export interface UniversityPartnerWire {
  id: number;
  country_id: number;
  country_name: string | null;
  country_slug: string | null;
  region_name: string | null;
  region_slug: string | null;
  name: string;
  slug: string;
  logo_url: string | null;
  website_url: string | null;
  description: string | null;
  student_count: number | null;
  partnership_status: string;
  partnership_start_date: string | null;
  partnership_end_date: string | null;
  display_order: number;
  is_active: boolean;
  public_visible: boolean;
  created_at: string;
  updated_at: string;
}

// ---------------------------------------------------------------------------
// Public summary types (no internal fields exposed)
// ---------------------------------------------------------------------------

export interface UniversityRegionSummary {
  name: string;
  slug: string;
  country_count: number;
  university_count: number;
  student_count: number | null;
}

export interface UniversityCountrySummary {
  name: string;
  slug: string;
  region_slug: string | null;
  university_count: number;
  student_count: number | null;
}

// ---------------------------------------------------------------------------
// Admin wire types (include source_system, external_id)
// ---------------------------------------------------------------------------

export interface AdminUniversityWire extends UniversityPartnerWire {
  external_id: string | null;
  source_system: string | null;
}

// ---------------------------------------------------------------------------
// List results
// ---------------------------------------------------------------------------

export interface UniversityRegionListResult {
  data: UniversityRegionWire[];
  pagination: PaginationMeta;
}

export interface UniversityCountryListResult {
  data: UniversityCountryWire[];
  pagination: PaginationMeta;
}

export interface UniversityPartnerListResult {
  data: UniversityPartnerWire[];
  pagination: PaginationMeta;
}

// ---------------------------------------------------------------------------
// Statistics (dynamic SQL aggregation)
// ---------------------------------------------------------------------------

export interface RegionStats {
  country_count: number;
  university_count: number;
  student_count: number | null;
}

export interface CountryStats {
  university_count: number;
  student_count: number | null;
}
