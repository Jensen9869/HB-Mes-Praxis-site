import type {
  UniversityRegion,
  UniversityCountry,
  UniversityPartner,
} from '../../database/schema/index.js';
import type {
  UniversityRegionWire,
  UniversityCountryWire,
  UniversityPartnerWire,
  AdminUniversityWire,
} from './university-partners.types.js';

// ---------------------------------------------------------------------------
// Region mapper
// ---------------------------------------------------------------------------

export function toRegionWire(
  row: UniversityRegion,
  stats: { country_count: number; university_count: number; student_count: number | null },
): UniversityRegionWire {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    display_order: row.displayOrder,
    is_active: row.isActive,
    public_visible: row.publicVisible,
    country_count: stats.country_count,
    university_count: stats.university_count,
    student_count: stats.student_count,
    created_at: row.createdAt,
    updated_at: row.updatedAt,
  };
}

// ---------------------------------------------------------------------------
// Country mapper
// ---------------------------------------------------------------------------

export function toCountryWire(
  row: UniversityCountry,
  regionName: string | null,
  regionSlug: string | null,
  stats: { university_count: number; student_count: number | null },
): UniversityCountryWire {
  return {
    id: row.id,
    region_id: row.regionId,
    region_name: regionName,
    region_slug: regionSlug,
    name: row.name,
    slug: row.slug,
    iso2: row.iso2,
    iso3: row.iso3,
    description: row.description,
    display_order: row.displayOrder,
    is_active: row.isActive,
    public_visible: row.publicVisible,
    university_count: stats.university_count,
    student_count: stats.student_count,
    created_at: row.createdAt,
    updated_at: row.updatedAt,
  };
}

// ---------------------------------------------------------------------------
// University mapper
// ---------------------------------------------------------------------------

export function toUniversityWire(
  row: UniversityPartner,
  countryName: string | null,
  countrySlug: string | null,
  regionName: string | null,
  regionSlug: string | null,
): UniversityPartnerWire {
  return {
    id: row.id,
    country_id: row.countryId,
    country_name: countryName,
    country_slug: countrySlug,
    region_name: regionName,
    region_slug: regionSlug,
    name: row.name,
    slug: row.slug,
    logo_url: row.logoUrl,
    website_url: row.websiteUrl,
    description: row.description,
    student_count: row.studentCount,
    partnership_status: row.partnershipStatus,
    partnership_start_date: row.partnershipStartDate?.split('T')[0] ?? null,
    partnership_end_date: row.partnershipEndDate?.split('T')[0] ?? null,
    display_order: row.displayOrder,
    is_active: row.isActive,
    public_visible: row.publicVisible,
    created_at: row.createdAt,
    updated_at: row.updatedAt,
  };
}

// ---------------------------------------------------------------------------
// Admin university mapper (includes source_system, external_id)
// ---------------------------------------------------------------------------

export function toAdminUniversityWire(
  row: UniversityPartner,
  countryName: string | null,
  countrySlug: string | null,
  regionName: string | null,
  regionSlug: string | null,
): AdminUniversityWire {
  return {
    ...toUniversityWire(row, countryName, countrySlug, regionName, regionSlug),
    external_id: row.externalId,
    source_system: row.sourceSystem,
  };
}
