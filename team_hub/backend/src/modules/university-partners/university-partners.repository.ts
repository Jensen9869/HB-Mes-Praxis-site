import {
  and,
  asc,
  count,
  eq,
  like,
  sql,
  inArray,
  type SQL,
} from 'drizzle-orm';
import type { DbClient } from '../../database/client.js';
import {
  universityRegions,
  universityCountries,
  universityPartners,
} from '../../database/schema/index.js';
import type {
  NewUniversityRegion,
  NewUniversityCountry,
  NewUniversityPartner,
} from '../../database/schema/index.js';
import { slugify } from '../../shared/utils/slug.js';
import type {
  RegionStats,
  CountryStats,
} from './university-partners.types.js';

// ---------------------------------------------------------------------------
// Slug helpers
// ---------------------------------------------------------------------------

async function findRegionSlugs(db: DbClient): Promise<string[]> {
  const rows = await db
    .select({ slug: universityRegions.slug })
    .from(universityRegions);
  return rows.map((r) => r.slug);
}

async function findCountrySlugsForRegion(
  db: DbClient,
  regionId: number,
): Promise<string[]> {
  const rows = await db
    .select({ slug: universityCountries.slug })
    .from(universityCountries)
    .where(eq(universityCountries.regionId, regionId));
  return rows.map((r) => r.slug);
}

async function findUniversitySlugsForCountry(
  db: DbClient,
  countryId: number,
): Promise<string[]> {
  const rows = await db
    .select({ slug: universityPartners.slug })
    .from(universityPartners)
    .where(eq(universityPartners.countryId, countryId));
  return rows.map((r) => r.slug);
}

function buildUniqueSlug(base: string, existing: string[]): string {
  const taken = new Set(existing);
  if (!taken.has(base)) return base;
  let candidate = base;
  let counter = 2;
  while (taken.has(candidate)) {
    candidate = `${base}-${counter}`;
    counter++;
  }
  return candidate;
}

// ---------------------------------------------------------------------------
// Repository
// ---------------------------------------------------------------------------

export function createUniversityPartnersRepository(db: DbClient) {
  // -----------------------------------------------------------------------
  // Statistics (SQL-side aggregation)
  // -----------------------------------------------------------------------

  async function getRegionStats(regionId: number): Promise<RegionStats> {
    const [countryRow] = await db
      .select({ count: count() })
      .from(universityCountries)
      .where(eq(universityCountries.regionId, regionId));

    const [uniRow] = await db
      .select({
        count: count(),
        studentSum: sql<number | null>`SUM(${universityPartners.studentCount})`,
      })
      .from(universityPartners)
      .innerJoin(
        universityCountries,
        eq(universityPartners.countryId, universityCountries.id),
      )
      .where(eq(universityCountries.regionId, regionId));

    return {
      country_count: countryRow?.count ?? 0,
      university_count: uniRow?.count ?? 0,
      student_count: uniRow?.studentSum ?? null,
    };
  }

  async function getCountryStats(countryId: number): Promise<CountryStats> {
    const [uniRow] = await db
      .select({
        count: count(),
        studentSum: sql<number | null>`SUM(${universityPartners.studentCount})`,
      })
      .from(universityPartners)
      .where(eq(universityPartners.countryId, countryId));

    return {
      university_count: uniRow?.count ?? 0,
      student_count: uniRow?.studentSum ?? null,
    };
  }
  // -----------------------------------------------------------------------
  // Regions
  // -----------------------------------------------------------------------

  async function findPublicRegions() {
    return db
      .select()
      .from(universityRegions)
      .where(
        and(
          eq(universityRegions.isActive, true),
          eq(universityRegions.publicVisible, true),
        ),
      )
      .orderBy(asc(universityRegions.displayOrder), asc(universityRegions.name));
  }

  async function findRegionById(id: number) {
    const rows = await db
      .select()
      .from(universityRegions)
      .where(eq(universityRegions.id, id))
      .limit(1);
    return rows[0] ?? null;
  }

  async function findRegionBySlug(slug: string) {
    const rows = await db
      .select()
      .from(universityRegions)
      .where(eq(universityRegions.slug, slug))
      .limit(1);
    return rows[0] ?? null;
  }

  async function findAllRegions() {
    return db
      .select()
      .from(universityRegions)
      .orderBy(asc(universityRegions.displayOrder), asc(universityRegions.name));
  }

  async function findAdminRegions(query: {
    search?: string;
    active?: string;
    public_visible?: string;
    page: number;
    page_size: number;
  }) {
    const conditions: SQL[] = [];
    if (query.search) {
      conditions.push(like(universityRegions.name, `%${query.search}%`));
    }
    if (query.active === 'true') {
      conditions.push(eq(universityRegions.isActive, true));
    } else if (query.active === 'false') {
      conditions.push(eq(universityRegions.isActive, false));
    }
    if (query.public_visible === 'true') {
      conditions.push(eq(universityRegions.publicVisible, true));
    } else if (query.public_visible === 'false') {
      conditions.push(eq(universityRegions.publicVisible, false));
    }

    const where = conditions.length > 0 ? and(...conditions) : undefined;

    const countResult = await db
      .select({ total: count() })
      .from(universityRegions)
      .where(where);

    const total = countResult[0]?.total ?? 0;

    const data = await db
      .select()
      .from(universityRegions)
      .where(where)
      .orderBy(asc(universityRegions.displayOrder), asc(universityRegions.name))
      .limit(query.page_size)
      .offset((query.page - 1) * query.page_size);

    return { data, total };
  }

  async function createRegion(data: NewUniversityRegion) {
    const rows = await db.insert(universityRegions).values(data).returning();
    const id = rows[0]?.id;
    if (!id) return null;
    return findRegionById(id);
  }

  async function updateRegion(id: number, data: Partial<NewUniversityRegion>) {
    await db.update(universityRegions).set(data).where(eq(universityRegions.id, id));
    return findRegionById(id);
  }

  // -----------------------------------------------------------------------
  // Countries
  // -----------------------------------------------------------------------

  async function findPublicCountriesByRegion(regionId: number) {
    return db
      .select()
      .from(universityCountries)
      .where(
        and(
          eq(universityCountries.regionId, regionId),
          eq(universityCountries.isActive, true),
          eq(universityCountries.publicVisible, true),
        ),
      )
      .orderBy(
        asc(universityCountries.displayOrder),
        asc(universityCountries.name),
      );
  }

  async function findCountryById(id: number) {
    const rows = await db
      .select()
      .from(universityCountries)
      .where(eq(universityCountries.id, id))
      .limit(1);
    return rows[0] ?? null;
  }

  async function findCountryBySlug(regionId: number, slug: string) {
    const rows = await db
      .select()
      .from(universityCountries)
      .where(
        and(
          eq(universityCountries.regionId, regionId),
          eq(universityCountries.slug, slug),
        ),
      )
      .limit(1);
    return rows[0] ?? null;
  }

  async function findAdminCountries(query: {
    search?: string;
    region?: number;
    active?: string;
    public_visible?: string;
    page: number;
    page_size: number;
  }) {
    const conditions: SQL[] = [];
    if (query.search) {
      conditions.push(like(universityCountries.name, `%${query.search}%`));
    }
    if (query.region) {
      conditions.push(eq(universityCountries.regionId, query.region));
    }
    if (query.active === 'true') {
      conditions.push(eq(universityCountries.isActive, true));
    } else if (query.active === 'false') {
      conditions.push(eq(universityCountries.isActive, false));
    }
    if (query.public_visible === 'true') {
      conditions.push(eq(universityCountries.publicVisible, true));
    } else if (query.public_visible === 'false') {
      conditions.push(eq(universityCountries.publicVisible, false));
    }

    const where = conditions.length > 0 ? and(...conditions) : undefined;

    const countResult = await db
      .select({ total: count() })
      .from(universityCountries)
      .where(where);

    const total = countResult[0]?.total ?? 0;

    const data = await db
      .select()
      .from(universityCountries)
      .where(where)
      .orderBy(
        asc(universityCountries.displayOrder),
        asc(universityCountries.name),
      )
      .limit(query.page_size)
      .offset((query.page - 1) * query.page_size);

    return { data, total };
  }

  async function createCountry(data: NewUniversityCountry) {
    const rows = await db.insert(universityCountries).values(data).returning();
    const id = rows[0]?.id;
    if (!id) return null;
    return findCountryById(id);
  }

  async function updateCountry(id: number, data: Partial<NewUniversityCountry>) {
    await db.update(universityCountries).set(data).where(eq(universityCountries.id, id));
    return findCountryById(id);
  }

  // -----------------------------------------------------------------------
  // Universities
  // -----------------------------------------------------------------------

  async function findPublicUniversitiesByCountry(countryId: number) {
    return db
      .select()
      .from(universityPartners)
      .where(
        and(
          eq(universityPartners.countryId, countryId),
          eq(universityPartners.isActive, true),
          eq(universityPartners.publicVisible, true),
        ),
      )
      .orderBy(
        asc(universityPartners.displayOrder),
        asc(universityPartners.name),
      );
  }

  async function findUniversityById(id: number) {
    const rows = await db
      .select()
      .from(universityPartners)
      .where(eq(universityPartners.id, id))
      .limit(1);
    return rows[0] ?? null;
  }

  async function findUniversityBySlug(
    countryId: number,
    slug: string,
  ) {
    const rows = await db
      .select()
      .from(universityPartners)
      .where(
        and(
          eq(universityPartners.countryId, countryId),
          eq(universityPartners.slug, slug),
        ),
      )
      .limit(1);
    return rows[0] ?? null;
  }

  async function findPublicUniversityBySlug(
    regionSlug: string,
    countrySlug: string,
    universitySlug: string,
  ) {
    const region = await findRegionBySlug(regionSlug);
    if (!region) return null;
    const country = await findCountryBySlug(region.id, countrySlug);
    if (!country) return null;
    const rows = await db
      .select()
      .from(universityPartners)
      .where(
        and(
          eq(universityPartners.countryId, country.id),
          eq(universityPartners.slug, universitySlug),
          eq(universityPartners.isActive, true),
          eq(universityPartners.publicVisible, true),
        ),
      )
      .limit(1);
    return rows[0] ?? null;
  }

  async function findAdminUniversities(query: {
    search?: string;
    region?: number;
    country?: number;
    active?: string;
    public_visible?: string;
    partnership_status?: string;
    page: number;
    page_size: number;
  }) {
    const conditions: SQL[] = [];
    if (query.search) {
      conditions.push(like(universityPartners.name, `%${query.search}%`));
    }
    if (query.country) {
      conditions.push(eq(universityPartners.countryId, query.country));
    }
    if (query.region) {
      const countryIds = db
        .select({ id: universityCountries.id })
        .from(universityCountries)
        .where(eq(universityCountries.regionId, query.region));
      conditions.push(inArray(universityPartners.countryId, countryIds));
    }
    if (query.active === 'true') {
      conditions.push(eq(universityPartners.isActive, true));
    } else if (query.active === 'false') {
      conditions.push(eq(universityPartners.isActive, false));
    }
    if (query.public_visible === 'true') {
      conditions.push(eq(universityPartners.publicVisible, true));
    } else if (query.public_visible === 'false') {
      conditions.push(eq(universityPartners.publicVisible, false));
    }
    if (query.partnership_status) {
      conditions.push(
        eq(universityPartners.partnershipStatus, query.partnership_status),
      );
    }

    const where = conditions.length > 0 ? and(...conditions) : undefined;

    const countResult = await db
      .select({ total: count() })
      .from(universityPartners)
      .where(where);

    const total = countResult[0]?.total ?? 0;

    const data = await db
      .select()
      .from(universityPartners)
      .where(where)
      .orderBy(
        asc(universityPartners.displayOrder),
        asc(universityPartners.name),
      )
      .limit(query.page_size)
      .offset((query.page - 1) * query.page_size);

    return { data, total };
  }

  async function createUniversity(data: NewUniversityPartner) {
    const rows = await db.insert(universityPartners).values(data).returning();
    const id = rows[0]?.id;
    if (!id) return null;
    return findUniversityById(id);
  }

  async function updateUniversity(
    id: number,
    data: Partial<NewUniversityPartner>,
  ) {
    await db
      .update(universityPartners)
      .set(data)
      .where(eq(universityPartners.id, id));
    return findUniversityById(id);
  }

  // -----------------------------------------------------------------------
  // Slug generation
  // -----------------------------------------------------------------------

  async function generateRegionSlug(name: string) {
    const existing = await findRegionSlugs(db);
    return buildUniqueSlug(slugify(name), existing);
  }

  async function generateCountrySlug(regionId: number, name: string) {
    const existing = await findCountrySlugsForRegion(db, regionId);
    return buildUniqueSlug(slugify(name), existing);
  }

  async function generateUniversitySlug(countryId: number, name: string) {
    const existing = await findUniversitySlugsForCountry(db, countryId);
    return buildUniqueSlug(slugify(name), existing);
  }

  // -----------------------------------------------------------------------
  // External identity lookup (future CRM integration)
  // -----------------------------------------------------------------------

  async function findByExternalId(
    sourceSystem: string,
    externalId: string,
  ) {
    const rows = await db
      .select()
      .from(universityPartners)
      .where(
        and(
          eq(universityPartners.sourceSystem, sourceSystem),
          eq(universityPartners.externalId, externalId),
        ),
      )
      .limit(1);
    return rows[0] ?? null;
  }

  return {
    // Regions
    findPublicRegions,
    findRegionById,
    findRegionBySlug,
    findAllRegions,
    findAdminRegions,
    createRegion,
    updateRegion,
    // Countries
    findPublicCountriesByRegion,
    findCountryById,
    findCountryBySlug,
    findAdminCountries,
    createCountry,
    updateCountry,
    // Universities
    findPublicUniversitiesByCountry,
    findUniversityById,
    findUniversityBySlug,
    findPublicUniversityBySlug,
    findAdminUniversities,
    createUniversity,
    updateUniversity,
    // Slug generation
    generateRegionSlug,
    generateCountrySlug,
    generateUniversitySlug,
    // Statistics
    getRegionStats,
    getCountryStats,
    // External identity
    findByExternalId,
  };
}

export type UniversityPartnersRepository = ReturnType<
  typeof createUniversityPartnersRepository
>;
