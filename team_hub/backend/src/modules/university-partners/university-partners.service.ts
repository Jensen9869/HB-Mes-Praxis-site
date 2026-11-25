import type { DbClient } from '../../database/client.js';
import { AppError, ErrorCodes } from '../../shared/errors/index.js';
import type { AuditLogger } from '../../shared/utils/audit.js';
import {
  createUniversityPartnersRepository,
  type UniversityPartnersRepository,
} from './university-partners.repository.js';
import {
  toRegionWire,
  toCountryWire,
  toUniversityWire,
  toAdminUniversityWire,
} from './university-partners.mapper.js';
import type {
  CreateRegionInput,
  UpdateRegionInput,
  CreateCountryInput,
  UpdateCountryInput,
  CreateUniversityInput,
  UpdateUniversityInput,
} from './university-partners.schemas.js';
import type {
  UniversityRegionWire,
  UniversityCountryWire,
  UniversityPartnerWire,
  AdminUniversityWire,
} from './university-partners.types.js';
import type { PaginationMeta } from '../../shared/utils/pagination.js';

export function createUniversityPartnersService(
  db: DbClient,
  audit: AuditLogger,
) {
  const repo: UniversityPartnersRepository =
    createUniversityPartnersRepository(db);

  // -----------------------------------------------------------------------
  // Public API
  // -----------------------------------------------------------------------

  async function listPublicRegions(): Promise<UniversityRegionWire[]> {
    const rows = await repo.findPublicRegions();
    const wire: UniversityRegionWire[] = [];
    for (const row of rows) {
      const stats = await repo.getRegionStats(row.id);
      wire.push(toRegionWire(row, stats));
    }
    return wire;
  }

  async function getPublicRegion(regionSlug: string) {
    const region = await repo.findRegionBySlug(regionSlug);
    if (!region) {
      throw new AppError('Region not found.', 404, ErrorCodes.NOT_FOUND);
    }
    const stats = await repo.getRegionStats(region.id);
    const countries = await repo.findPublicCountriesByRegion(region.id);
    const countryWires: UniversityCountryWire[] = [];
    for (const country of countries) {
      const cStats = await repo.getCountryStats(country.id);
      countryWires.push(
        toCountryWire(country, region.name, region.slug, cStats),
      );
    }
    return {
      ...toRegionWire(region, stats),
      countries: countryWires,
    };
  }

  async function getPublicCountry(regionSlug: string, countrySlug: string) {
    const region = await repo.findRegionBySlug(regionSlug);
    if (!region) {
      throw new AppError('Region not found.', 404, ErrorCodes.NOT_FOUND);
    }
    const country = await repo.findCountryBySlug(region.id, countrySlug);
    if (!country) {
      throw new AppError('Country not found.', 404, ErrorCodes.NOT_FOUND);
    }
    const stats = await repo.getCountryStats(country.id);
    const universities = await repo.findPublicUniversitiesByCountry(country.id);
    const uniWires: UniversityPartnerWire[] = [];
    for (const uni of universities) {
      uniWires.push(
        toUniversityWire(
          uni,
          country.name,
          country.slug,
          region.name,
          region.slug,
        ),
      );
    }
    return {
      ...toCountryWire(country, region.name, region.slug, stats),
      universities: uniWires,
    };
  }

  async function getPublicUniversity(
    regionSlug: string,
    countrySlug: string,
    universitySlug: string,
  ) {
    const region = await repo.findRegionBySlug(regionSlug);
    if (!region) {
      throw new AppError('Region not found.', 404, ErrorCodes.NOT_FOUND);
    }
    const country = await repo.findCountryBySlug(region.id, countrySlug);
    if (!country) {
      throw new AppError('Country not found.', 404, ErrorCodes.NOT_FOUND);
    }
    const uni = await repo.findUniversityBySlug(country.id, universitySlug);
    if (!uni || !uni.isActive || !uni.publicVisible) {
      throw new AppError('University not found.', 404, ErrorCodes.NOT_FOUND);
    }
    return toUniversityWire(
      uni,
      country.name,
      country.slug,
      region.name,
      region.slug,
    );
  }

  // -----------------------------------------------------------------------
  // Admin — Regions
  // -----------------------------------------------------------------------

  async function adminListRegions(query: {
    search?: string;
    active?: string;
    public_visible?: string;
    page: number;
    page_size: number;
  }) {
    const { data, total } = await repo.findAdminRegions(query);
    const wire: UniversityRegionWire[] = [];
    for (const row of data) {
      const stats = await repo.getRegionStats(row.id);
      wire.push(toRegionWire(row, stats));
    }
    const pagination: PaginationMeta = {
      total,
      page: query.page,
      pageSize: query.page_size,
      totalPages: total === 0 ? 0 : Math.ceil(total / query.page_size),
      hasNextPage: query.page * query.page_size < total,
      hasPrevPage: query.page > 1,
    };
    return { data: wire, pagination };
  }

  async function adminCreateRegion(
    input: CreateRegionInput,
    actor: string,
  ): Promise<UniversityRegionWire> {
    const slug = input.slug || (await repo.generateRegionSlug(input.name));
    const row = await repo.createRegion({
      name: input.name,
      slug,
      description: input.description ?? null,
      displayOrder: input.displayOrder,
      isActive: input.isActive,
      publicVisible: input.publicVisible,
    });
    if (!row) {
      throw new AppError(
        'Failed to create region.',
        500,
        ErrorCodes.INTERNAL_ERROR,
      );
    }
    await audit.log({
      actorId: actor,
      action: 'university_region.created',
      entityType: 'university_region',
      entityId: row.id,
      metadata: { slug, name: input.name },
    });
    const stats = await repo.getRegionStats(row.id);
    return toRegionWire(row, stats);
  }

  async function adminUpdateRegion(
    id: number,
    input: UpdateRegionInput,
    actor: string,
  ): Promise<UniversityRegionWire> {
    const existing = await repo.findRegionById(id);
    if (!existing) {
      throw new AppError('Region not found.', 404, ErrorCodes.NOT_FOUND);
    }
    const data: Record<string, unknown> = {};
    if (input.name !== undefined) {
      data.name = input.name;
      data.slug = await repo.generateRegionSlug(input.name);
    }
    if (input.description !== undefined) data.description = input.description ?? null;
    if (input.displayOrder !== undefined) data.displayOrder = input.displayOrder;
    if (input.isActive !== undefined) data.isActive = input.isActive;
    if (input.publicVisible !== undefined) data.publicVisible = input.publicVisible;

    const row = await repo.updateRegion(id, data);
    if (!row) {
      throw new AppError(
        'Failed to update region.',
        500,
        ErrorCodes.INTERNAL_ERROR,
      );
    }
    await audit.log({
      actorId: actor,
      action: 'university_region.updated',
      entityType: 'university_region',
      entityId: id,
      metadata: input,
    });
    const stats = await repo.getRegionStats(row.id);
    return toRegionWire(row, stats);
  }

  async function adminActivateRegion(
    id: number,
    actor: string,
  ): Promise<UniversityRegionWire> {
    const existing = await repo.findRegionById(id);
    if (!existing) {
      throw new AppError('Region not found.', 404, ErrorCodes.NOT_FOUND);
    }
    const row = await repo.updateRegion(id, { isActive: true });
    if (!row) {
      throw new AppError(
        'Failed to activate region.',
        500,
        ErrorCodes.INTERNAL_ERROR,
      );
    }
    await audit.log({
      actorId: actor,
      action: 'university_region.activated',
      entityType: 'university_region',
      entityId: id,
    });
    const stats = await repo.getRegionStats(row.id);
    return toRegionWire(row, stats);
  }

  async function adminDeactivateRegion(
    id: number,
    actor: string,
  ): Promise<UniversityRegionWire> {
    const existing = await repo.findRegionById(id);
    if (!existing) {
      throw new AppError('Region not found.', 404, ErrorCodes.NOT_FOUND);
    }
    const row = await repo.updateRegion(id, { isActive: false });
    if (!row) {
      throw new AppError(
        'Failed to deactivate region.',
        500,
        ErrorCodes.INTERNAL_ERROR,
      );
    }
    await audit.log({
      actorId: actor,
      action: 'university_region.deactivated',
      entityType: 'university_region',
      entityId: id,
    });
    const stats = await repo.getRegionStats(row.id);
    return toRegionWire(row, stats);
  }

  // -----------------------------------------------------------------------
  // Admin — Countries
  // -----------------------------------------------------------------------

  async function adminListCountries(query: {
    search?: string;
    region?: number;
    active?: string;
    public_visible?: string;
    page: number;
    page_size: number;
  }) {
    const { data, total } = await repo.findAdminCountries(query);
    const wire: UniversityCountryWire[] = [];
    for (const row of data) {
      const region = await repo.findRegionById(row.regionId);
      const stats = await repo.getCountryStats(row.id);
      wire.push(
        toCountryWire(
          row,
          region?.name ?? null,
          region?.slug ?? null,
          stats,
        ),
      );
    }
    const pagination: PaginationMeta = {
      total,
      page: query.page,
      pageSize: query.page_size,
      totalPages: total === 0 ? 0 : Math.ceil(total / query.page_size),
      hasNextPage: query.page * query.page_size < total,
      hasPrevPage: query.page > 1,
    };
    return { data: wire, pagination };
  }

  async function adminCreateCountry(
    input: CreateCountryInput,
    actor: string,
  ): Promise<UniversityCountryWire> {
    const region = await repo.findRegionById(input.regionId);
    if (!region) {
      throw new AppError(
        'Region not found.',
        404,
        ErrorCodes.NOT_FOUND,
      );
    }
    const slug =
      input.slug ||
      (await repo.generateCountrySlug(input.regionId, input.name));
    const row = await repo.createCountry({
      regionId: input.regionId,
      name: input.name,
      slug,
      iso2: input.iso2 ?? null,
      iso3: input.iso3 ?? null,
      description: input.description ?? null,
      displayOrder: input.displayOrder,
      isActive: input.isActive,
      publicVisible: input.publicVisible,
    });
    if (!row) {
      throw new AppError(
        'Failed to create country.',
        500,
        ErrorCodes.INTERNAL_ERROR,
      );
    }
    await audit.log({
      actorId: actor,
      action: 'university_country.created',
      entityType: 'university_country',
      entityId: row.id,
      metadata: { slug, name: input.name, regionId: input.regionId },
    });
    const stats = await repo.getCountryStats(row.id);
    return toCountryWire(row, region.name, region.slug, stats);
  }

  async function adminUpdateCountry(
    id: number,
    input: UpdateCountryInput,
    actor: string,
  ): Promise<UniversityCountryWire> {
    const existing = await repo.findCountryById(id);
    if (!existing) {
      throw new AppError('Country not found.', 404, ErrorCodes.NOT_FOUND);
    }
    const data: Record<string, unknown> = {};
    if (input.regionId !== undefined) data.regionId = input.regionId;
    if (input.name !== undefined) {
      data.name = input.name;
      const regionId = (input.regionId ?? existing.regionId) as number;
      data.slug = await repo.generateCountrySlug(regionId, input.name);
    }
    if (input.iso2 !== undefined) data.iso2 = input.iso2 ?? null;
    if (input.iso3 !== undefined) data.iso3 = input.iso3 ?? null;
    if (input.description !== undefined) data.description = input.description ?? null;
    if (input.displayOrder !== undefined) data.displayOrder = input.displayOrder;
    if (input.isActive !== undefined) data.isActive = input.isActive;
    if (input.publicVisible !== undefined) data.publicVisible = input.publicVisible;

    const row = await repo.updateCountry(id, data);
    if (!row) {
      throw new AppError(
        'Failed to update country.',
        500,
        ErrorCodes.INTERNAL_ERROR,
      );
    }
    await audit.log({
      actorId: actor,
      action: 'university_country.updated',
      entityType: 'university_country',
      entityId: id,
      metadata: input,
    });
    const region = await repo.findRegionById(row.regionId);
    const stats = await repo.getCountryStats(row.id);
    return toCountryWire(row, region?.name ?? null, region?.slug ?? null, stats);
  }

  async function adminActivateCountry(
    id: number,
    actor: string,
  ): Promise<UniversityCountryWire> {
    const existing = await repo.findCountryById(id);
    if (!existing) {
      throw new AppError('Country not found.', 404, ErrorCodes.NOT_FOUND);
    }
    const row = await repo.updateCountry(id, { isActive: true });
    if (!row) {
      throw new AppError(
        'Failed to activate country.',
        500,
        ErrorCodes.INTERNAL_ERROR,
      );
    }
    await audit.log({
      actorId: actor,
      action: 'university_country.activated',
      entityType: 'university_country',
      entityId: id,
    });
    const region = await repo.findRegionById(row.regionId);
    const stats = await repo.getCountryStats(row.id);
    return toCountryWire(row, region?.name ?? null, region?.slug ?? null, stats);
  }

  async function adminDeactivateCountry(
    id: number,
    actor: string,
  ): Promise<UniversityCountryWire> {
    const existing = await repo.findCountryById(id);
    if (!existing) {
      throw new AppError('Country not found.', 404, ErrorCodes.NOT_FOUND);
    }
    const row = await repo.updateCountry(id, { isActive: false });
    if (!row) {
      throw new AppError(
        'Failed to deactivate country.',
        500,
        ErrorCodes.INTERNAL_ERROR,
      );
    }
    await audit.log({
      actorId: actor,
      action: 'university_country.deactivated',
      entityType: 'university_country',
      entityId: id,
    });
    const region = await repo.findRegionById(row.regionId);
    const stats = await repo.getCountryStats(row.id);
    return toCountryWire(row, region?.name ?? null, region?.slug ?? null, stats);
  }

  // -----------------------------------------------------------------------
  // Admin — Universities
  // -----------------------------------------------------------------------

  async function adminListUniversities(query: {
    search?: string;
    region?: number;
    country?: number;
    active?: string;
    public_visible?: string;
    partnership_status?: string;
    page: number;
    page_size: number;
  }) {
    const { data, total } = await repo.findAdminUniversities(query);
    const wire: AdminUniversityWire[] = [];
    for (const row of data) {
      const country = await repo.findCountryById(row.countryId);
      const region = country
        ? await repo.findRegionById(country.regionId)
        : null;
      wire.push(
        toAdminUniversityWire(
          row,
          country?.name ?? null,
          country?.slug ?? null,
          region?.name ?? null,
          region?.slug ?? null,
        ),
      );
    }
    const pagination: PaginationMeta = {
      total,
      page: query.page,
      pageSize: query.page_size,
      totalPages: total === 0 ? 0 : Math.ceil(total / query.page_size),
      hasNextPage: query.page * query.page_size < total,
      hasPrevPage: query.page > 1,
    };
    return { data: wire, pagination };
  }

  async function adminCreateUniversity(
    input: CreateUniversityInput,
    actor: string,
  ): Promise<AdminUniversityWire> {
    const country = await repo.findCountryById(input.countryId);
    if (!country) {
      throw new AppError(
        'Country not found.',
        404,
        ErrorCodes.NOT_FOUND,
      );
    }
    const slug =
      input.slug ||
      (await repo.generateUniversitySlug(input.countryId, input.name));
    const row = await repo.createUniversity({
      countryId: input.countryId,
      name: input.name,
      slug,
      logoUrl: input.logoUrl ?? null,
      websiteUrl: input.websiteUrl ?? null,
      description: input.description ?? null,
      studentCount: input.studentCount ?? null,
      partnershipStatus: input.partnershipStatus,
      partnershipStartDate: input.partnershipStartDate ?? null,
      partnershipEndDate: input.partnershipEndDate ?? null,
      externalId: input.externalId ?? null,
      sourceSystem: input.sourceSystem ?? null,
      displayOrder: input.displayOrder,
      isActive: input.isActive,
      publicVisible: input.publicVisible,
    });
    if (!row) {
      throw new AppError(
        'Failed to create university.',
        500,
        ErrorCodes.INTERNAL_ERROR,
      );
    }
    await audit.log({
      actorId: actor,
      action: 'university_partner.created',
      entityType: 'university_partner',
      entityId: row.id,
      metadata: { slug, name: input.name, countryId: input.countryId },
    });
    const region = await repo.findRegionById(country.regionId);
    return toAdminUniversityWire(
      row,
      country.name,
      country.slug,
      region?.name ?? null,
      region?.slug ?? null,
    );
  }

  async function adminUpdateUniversity(
    id: number,
    input: UpdateUniversityInput,
    actor: string,
  ): Promise<AdminUniversityWire> {
    const existing = await repo.findUniversityById(id);
    if (!existing) {
      throw new AppError('University not found.', 404, ErrorCodes.NOT_FOUND);
    }
    const data: Record<string, unknown> = {};
    if (input.countryId !== undefined) data.countryId = input.countryId;
    if (input.name !== undefined) {
      data.name = input.name;
      const countryId = (input.countryId ?? existing.countryId) as number;
      data.slug = await repo.generateUniversitySlug(countryId, input.name);
    }
    if (input.logoUrl !== undefined) data.logoUrl = input.logoUrl ?? null;
    if (input.websiteUrl !== undefined) data.websiteUrl = input.websiteUrl ?? null;
    if (input.description !== undefined) data.description = input.description ?? null;
    if (input.studentCount !== undefined) data.studentCount = input.studentCount ?? null;
    if (input.partnershipStatus !== undefined) data.partnershipStatus = input.partnershipStatus;
    if (input.partnershipStartDate !== undefined) data.partnershipStartDate = input.partnershipStartDate ?? null;
    if (input.partnershipEndDate !== undefined) data.partnershipEndDate = input.partnershipEndDate ?? null;
    if (input.displayOrder !== undefined) data.displayOrder = input.displayOrder;
    if (input.isActive !== undefined) data.isActive = input.isActive;
    if (input.publicVisible !== undefined) data.publicVisible = input.publicVisible;

    const row = await repo.updateUniversity(id, data);
    if (!row) {
      throw new AppError(
        'Failed to update university.',
        500,
        ErrorCodes.INTERNAL_ERROR,
      );
    }
    await audit.log({
      actorId: actor,
      action: 'university_partner.updated',
      entityType: 'university_partner',
      entityId: id,
      metadata: input,
    });
    const country = await repo.findCountryById(row.countryId);
    const region = country
      ? await repo.findRegionById(country.regionId)
      : null;
    return toAdminUniversityWire(
      row,
      country?.name ?? null,
      country?.slug ?? null,
      region?.name ?? null,
      region?.slug ?? null,
    );
  }

  async function adminPublishUniversity(
    id: number,
    actor: string,
  ): Promise<AdminUniversityWire> {
    const existing = await repo.findUniversityById(id);
    if (!existing) {
      throw new AppError('University not found.', 404, ErrorCodes.NOT_FOUND);
    }
    const row = await repo.updateUniversity(id, { publicVisible: true });
    if (!row) {
      throw new AppError(
        'Failed to publish university.',
        500,
        ErrorCodes.INTERNAL_ERROR,
      );
    }
    await audit.log({
      actorId: actor,
      action: 'university_partner.published',
      entityType: 'university_partner',
      entityId: id,
    });
    const country = await repo.findCountryById(row.countryId);
    const region = country
      ? await repo.findRegionById(country.regionId)
      : null;
    return toAdminUniversityWire(
      row,
      country?.name ?? null,
      country?.slug ?? null,
      region?.name ?? null,
      region?.slug ?? null,
    );
  }

  async function adminUnpublishUniversity(
    id: number,
    actor: string,
  ): Promise<AdminUniversityWire> {
    const existing = await repo.findUniversityById(id);
    if (!existing) {
      throw new AppError('University not found.', 404, ErrorCodes.NOT_FOUND);
    }
    const row = await repo.updateUniversity(id, { publicVisible: false });
    if (!row) {
      throw new AppError(
        'Failed to unpublish university.',
        500,
        ErrorCodes.INTERNAL_ERROR,
      );
    }
    await audit.log({
      actorId: actor,
      action: 'university_partner.unpublished',
      entityType: 'university_partner',
      entityId: id,
    });
    const country = await repo.findCountryById(row.countryId);
    const region = country
      ? await repo.findRegionById(country.regionId)
      : null;
    return toAdminUniversityWire(
      row,
      country?.name ?? null,
      country?.slug ?? null,
      region?.name ?? null,
      region?.slug ?? null,
    );
  }

  async function adminActivateUniversity(
    id: number,
    actor: string,
  ): Promise<AdminUniversityWire> {
    const existing = await repo.findUniversityById(id);
    if (!existing) {
      throw new AppError('University not found.', 404, ErrorCodes.NOT_FOUND);
    }
    const row = await repo.updateUniversity(id, { isActive: true });
    if (!row) {
      throw new AppError(
        'Failed to activate university.',
        500,
        ErrorCodes.INTERNAL_ERROR,
      );
    }
    await audit.log({
      actorId: actor,
      action: 'university_partner.activated',
      entityType: 'university_partner',
      entityId: id,
    });
    const country = await repo.findCountryById(row.countryId);
    const region = country
      ? await repo.findRegionById(country.regionId)
      : null;
    return toAdminUniversityWire(
      row,
      country?.name ?? null,
      country?.slug ?? null,
      region?.name ?? null,
      region?.slug ?? null,
    );
  }

  async function adminDeactivateUniversity(
    id: number,
    actor: string,
  ): Promise<AdminUniversityWire> {
    const existing = await repo.findUniversityById(id);
    if (!existing) {
      throw new AppError('University not found.', 404, ErrorCodes.NOT_FOUND);
    }
    const row = await repo.updateUniversity(id, { isActive: false });
    if (!row) {
      throw new AppError(
        'Failed to deactivate university.',
        500,
        ErrorCodes.INTERNAL_ERROR,
      );
    }
    await audit.log({
      actorId: actor,
      action: 'university_partner.deactivated',
      entityType: 'university_partner',
      entityId: id,
    });
    const country = await repo.findCountryById(row.countryId);
    const region = country
      ? await repo.findRegionById(country.regionId)
      : null;
    return toAdminUniversityWire(
      row,
      country?.name ?? null,
      country?.slug ?? null,
      region?.name ?? null,
      region?.slug ?? null,
    );
  }

  return {
    // Public
    listPublicRegions,
    getPublicRegion,
    getPublicCountry,
    getPublicUniversity,
    // Admin regions
    adminListRegions,
    adminCreateRegion,
    adminUpdateRegion,
    adminActivateRegion,
    adminDeactivateRegion,
    // Admin countries
    adminListCountries,
    adminCreateCountry,
    adminUpdateCountry,
    adminActivateCountry,
    adminDeactivateCountry,
    // Admin universities
    adminListUniversities,
    adminCreateUniversity,
    adminUpdateUniversity,
    adminPublishUniversity,
    adminUnpublishUniversity,
    adminActivateUniversity,
    adminDeactivateUniversity,
  };
}

export type UniversityPartnersService = ReturnType<
  typeof createUniversityPartnersService
>;
