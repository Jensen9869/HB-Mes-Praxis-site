export interface UniversityRegion {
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

export interface UniversityCountry {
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

export interface UniversityPartner {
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
  external_id: string | null;
  source_system: string | null;
  display_order: number;
  is_active: boolean;
  public_visible: boolean;
  created_at: string;
  updated_at: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}
