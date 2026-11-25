import { Router } from 'express';
import type { DbClient } from '../../database/client.js';
import { createAuditLogger } from '../../shared/utils/audit.js';
import { asyncHandler } from '../../shared/utils/async-handler.js';
import { requireApiKey } from '../../middleware/auth.middleware.js';
import { requireEditorOrAdmin } from '../../middleware/authorization.middleware.js';
import { validate } from '../../middleware/validation.middleware.js';
import { createWriteRateLimiter } from '../../middleware/rate-limit.middleware.js';
import { createUniversityPartnersController } from './university-partners.controller.js';
import { createUniversityPartnersService } from './university-partners.service.js';
import {
  createRegionSchema,
  updateRegionSchema,
  regionIdParamsSchema,
  regionSlugParamsSchema,
  createCountrySchema,
  updateCountrySchema,
  countryIdParamsSchema,
  countrySlugParamsSchema,
  createUniversitySchema,
  updateUniversitySchema,
  universityIdParamsSchema,
  universitySlugParamsSchema,
  adminRegionsQuerySchema,
  adminCountriesQuerySchema,
  adminUniversitiesQuerySchema,
} from './university-partners.schemas.js';

export function createUniversityPartnersRoutes(db: DbClient): Router {
  const router = Router();
  const audit = createAuditLogger(db);
  const service = createUniversityPartnersService(db, audit);
  const controller = createUniversityPartnersController(service);
  const writeLimiter = createWriteRateLimiter();
  const adminGuard = [requireApiKey(db), requireEditorOrAdmin()];

  // -----------------------------------------------------------------------
  // Public routes
  // -----------------------------------------------------------------------

  router.get('/', asyncHandler(controller.listPublicRegions));
  router.get('/regions', asyncHandler(controller.listPublicRegions));

  router.get(
    '/regions/:regionSlug',
    validate({ params: regionSlugParamsSchema }),
    asyncHandler(controller.getPublicRegion),
  );

  router.get(
    '/regions/:regionSlug/countries/:countrySlug',
    validate({ params: countrySlugParamsSchema }),
    asyncHandler(controller.getPublicCountry),
  );

  router.get(
    '/regions/:regionSlug/countries/:countrySlug/universities/:universitySlug',
    validate({ params: universitySlugParamsSchema }),
    asyncHandler(controller.getPublicUniversity),
  );

  // -----------------------------------------------------------------------
  // Admin routes — Regions
  // -----------------------------------------------------------------------

  router.get(
    '/admin/regions',
    ...adminGuard,
    validate({ query: adminRegionsQuerySchema }),
    asyncHandler(controller.adminListRegions),
  );

  router.post(
    '/admin/regions',
    writeLimiter,
    ...adminGuard,
    validate({ body: createRegionSchema }),
    asyncHandler(controller.adminCreateRegion),
  );

  router.patch(
    '/admin/regions/:id',
    writeLimiter,
    ...adminGuard,
    validate({ params: regionIdParamsSchema, body: updateRegionSchema }),
    asyncHandler(controller.adminUpdateRegion),
  );

  router.post(
    '/admin/regions/:id/activate',
    writeLimiter,
    ...adminGuard,
    validate({ params: regionIdParamsSchema }),
    asyncHandler(controller.adminActivateRegion),
  );

  router.post(
    '/admin/regions/:id/deactivate',
    writeLimiter,
    ...adminGuard,
    validate({ params: regionIdParamsSchema }),
    asyncHandler(controller.adminDeactivateRegion),
  );

  // -----------------------------------------------------------------------
  // Admin routes — Countries
  // -----------------------------------------------------------------------

  router.get(
    '/admin/countries',
    ...adminGuard,
    validate({ query: adminCountriesQuerySchema }),
    asyncHandler(controller.adminListCountries),
  );

  router.post(
    '/admin/countries',
    writeLimiter,
    ...adminGuard,
    validate({ body: createCountrySchema }),
    asyncHandler(controller.adminCreateCountry),
  );

  router.patch(
    '/admin/countries/:id',
    writeLimiter,
    ...adminGuard,
    validate({ params: countryIdParamsSchema, body: updateCountrySchema }),
    asyncHandler(controller.adminUpdateCountry),
  );

  router.post(
    '/admin/countries/:id/activate',
    writeLimiter,
    ...adminGuard,
    validate({ params: countryIdParamsSchema }),
    asyncHandler(controller.adminActivateCountry),
  );

  router.post(
    '/admin/countries/:id/deactivate',
    writeLimiter,
    ...adminGuard,
    validate({ params: countryIdParamsSchema }),
    asyncHandler(controller.adminDeactivateCountry),
  );

  // -----------------------------------------------------------------------
  // Admin routes — Universities
  // -----------------------------------------------------------------------

  router.get(
    '/admin/universities',
    ...adminGuard,
    validate({ query: adminUniversitiesQuerySchema }),
    asyncHandler(controller.adminListUniversities),
  );

  router.post(
    '/admin/universities',
    writeLimiter,
    ...adminGuard,
    validate({ body: createUniversitySchema }),
    asyncHandler(controller.adminCreateUniversity),
  );

  router.patch(
    '/admin/universities/:id',
    writeLimiter,
    ...adminGuard,
    validate({ params: universityIdParamsSchema, body: updateUniversitySchema }),
    asyncHandler(controller.adminUpdateUniversity),
  );

  router.post(
    '/admin/universities/:id/publish',
    writeLimiter,
    ...adminGuard,
    validate({ params: universityIdParamsSchema }),
    asyncHandler(controller.adminPublishUniversity),
  );

  router.post(
    '/admin/universities/:id/unpublish',
    writeLimiter,
    ...adminGuard,
    validate({ params: universityIdParamsSchema }),
    asyncHandler(controller.adminUnpublishUniversity),
  );

  router.post(
    '/admin/universities/:id/activate',
    writeLimiter,
    ...adminGuard,
    validate({ params: universityIdParamsSchema }),
    asyncHandler(controller.adminActivateUniversity),
  );

  router.post(
    '/admin/universities/:id/deactivate',
    writeLimiter,
    ...adminGuard,
    validate({ params: universityIdParamsSchema }),
    asyncHandler(controller.adminDeactivateUniversity),
  );

  return router;
}
