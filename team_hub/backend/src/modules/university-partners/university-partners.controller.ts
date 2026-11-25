import type { Request, Response } from 'express';
import { apiSuccess } from '../../shared/http/api-response.js';
import { HttpStatus } from '../../shared/constants/http-status.js';
import type { UniversityPartnersService } from './university-partners.service.js';

function snakeToCamel(obj: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(obj)) {
    const camel = key.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase());
    out[camel] = val;
  }
  return out;
}

export function createUniversityPartnersController(
  service: UniversityPartnersService,
) {
  // -----------------------------------------------------------------------
  // Public
  // -----------------------------------------------------------------------

  async function listPublicRegions(_req: Request, res: Response) {
    const data = await service.listPublicRegions();
    res.status(HttpStatus.OK).json(apiSuccess(data));
  }

  async function getPublicRegion(req: Request, res: Response) {
    const { regionSlug } = req.params as { regionSlug: string };
    const data = await service.getPublicRegion(regionSlug);
    res.status(HttpStatus.OK).json(apiSuccess(data));
  }

  async function getPublicCountry(req: Request, res: Response) {
    const { regionSlug, countrySlug } = req.params as {
      regionSlug: string;
      countrySlug: string;
    };
    const data = await service.getPublicCountry(regionSlug, countrySlug);
    res.status(HttpStatus.OK).json(apiSuccess(data));
  }

  async function getPublicUniversity(req: Request, res: Response) {
    const { regionSlug, countrySlug, universitySlug } = req.params as {
      regionSlug: string;
      countrySlug: string;
      universitySlug: string;
    };
    const data = await service.getPublicUniversity(
      regionSlug,
      countrySlug,
      universitySlug,
    );
    res.status(HttpStatus.OK).json(apiSuccess(data));
  }

  // -----------------------------------------------------------------------
  // Admin — Regions
  // -----------------------------------------------------------------------

  async function adminListRegions(req: Request, res: Response) {
    const result = await service.adminListRegions(req.query as never);
    res.status(HttpStatus.OK).json(apiSuccess(result.data, result.pagination));
  }

  async function adminCreateRegion(req: Request, res: Response) {
    const actor = res.locals.auth?.principal ?? 'api';
    const data = await service.adminCreateRegion(snakeToCamel(req.body) as never, actor);
    res.status(HttpStatus.CREATED).json(apiSuccess(data));
  }

  async function adminUpdateRegion(req: Request, res: Response) {
    const { id } = req.params as { id: string };
    const actor = res.locals.auth?.principal ?? 'api';
    const data = await service.adminUpdateRegion(Number(id), snakeToCamel(req.body) as never, actor);
    res.status(HttpStatus.OK).json(apiSuccess(data));
  }

  async function adminActivateRegion(req: Request, res: Response) {
    const { id } = req.params as { id: string };
    const actor = res.locals.auth?.principal ?? 'api';
    const data = await service.adminActivateRegion(Number(id), actor);
    res.status(HttpStatus.OK).json(apiSuccess(data));
  }

  async function adminDeactivateRegion(req: Request, res: Response) {
    const { id } = req.params as { id: string };
    const actor = res.locals.auth?.principal ?? 'api';
    const data = await service.adminDeactivateRegion(Number(id), actor);
    res.status(HttpStatus.OK).json(apiSuccess(data));
  }

  // -----------------------------------------------------------------------
  // Admin — Countries
  // -----------------------------------------------------------------------

  async function adminListCountries(req: Request, res: Response) {
    const result = await service.adminListCountries(req.query as never);
    res.status(HttpStatus.OK).json(apiSuccess(result.data, result.pagination));
  }

  async function adminCreateCountry(req: Request, res: Response) {
    const actor = res.locals.auth?.principal ?? 'api';
    const data = await service.adminCreateCountry(snakeToCamel(req.body) as never, actor);
    res.status(HttpStatus.CREATED).json(apiSuccess(data));
  }

  async function adminUpdateCountry(req: Request, res: Response) {
    const { id } = req.params as { id: string };
    const actor = res.locals.auth?.principal ?? 'api';
    const data = await service.adminUpdateCountry(Number(id), snakeToCamel(req.body) as never, actor);
    res.status(HttpStatus.OK).json(apiSuccess(data));
  }

  async function adminActivateCountry(req: Request, res: Response) {
    const { id } = req.params as { id: string };
    const actor = res.locals.auth?.principal ?? 'api';
    const data = await service.adminActivateCountry(Number(id), actor);
    res.status(HttpStatus.OK).json(apiSuccess(data));
  }

  async function adminDeactivateCountry(req: Request, res: Response) {
    const { id } = req.params as { id: string };
    const actor = res.locals.auth?.principal ?? 'api';
    const data = await service.adminDeactivateCountry(Number(id), actor);
    res.status(HttpStatus.OK).json(apiSuccess(data));
  }

  // -----------------------------------------------------------------------
  // Admin — Universities
  // -----------------------------------------------------------------------

  async function adminListUniversities(req: Request, res: Response) {
    const result = await service.adminListUniversities(req.query as never);
    res.status(HttpStatus.OK).json(apiSuccess(result.data, result.pagination));
  }

  async function adminCreateUniversity(req: Request, res: Response) {
    const actor = res.locals.auth?.principal ?? 'api';
    const data = await service.adminCreateUniversity(snakeToCamel(req.body) as never, actor);
    res.status(HttpStatus.CREATED).json(apiSuccess(data));
  }

  async function adminUpdateUniversity(req: Request, res: Response) {
    const { id } = req.params as { id: string };
    const actor = res.locals.auth?.principal ?? 'api';
    const data = await service.adminUpdateUniversity(Number(id), snakeToCamel(req.body) as never, actor);
    res.status(HttpStatus.OK).json(apiSuccess(data));
  }

  async function adminPublishUniversity(req: Request, res: Response) {
    const { id } = req.params as { id: string };
    const actor = res.locals.auth?.principal ?? 'api';
    const data = await service.adminPublishUniversity(Number(id), actor);
    res.status(HttpStatus.OK).json(apiSuccess(data));
  }

  async function adminUnpublishUniversity(req: Request, res: Response) {
    const { id } = req.params as { id: string };
    const actor = res.locals.auth?.principal ?? 'api';
    const data = await service.adminUnpublishUniversity(Number(id), actor);
    res.status(HttpStatus.OK).json(apiSuccess(data));
  }

  async function adminActivateUniversity(req: Request, res: Response) {
    const { id } = req.params as { id: string };
    const actor = res.locals.auth?.principal ?? 'api';
    const data = await service.adminActivateUniversity(Number(id), actor);
    res.status(HttpStatus.OK).json(apiSuccess(data));
  }

  async function adminDeactivateUniversity(req: Request, res: Response) {
    const { id } = req.params as { id: string };
    const actor = res.locals.auth?.principal ?? 'api';
    const data = await service.adminDeactivateUniversity(Number(id), actor);
    res.status(HttpStatus.OK).json(apiSuccess(data));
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

export type UniversityPartnersController = ReturnType<
  typeof createUniversityPartnersController
>;
