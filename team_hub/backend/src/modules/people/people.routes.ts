import { Router } from 'express';
import type { DbClient } from '../../database/client.js';

import { createAuditLogger } from '../../shared/utils/audit.js';
import { asyncHandler } from '../../shared/utils/async-handler.js';
import { requireApiKey } from '../../middleware/auth.middleware.js';
import { requireEditorOrAdmin } from '../../middleware/authorization.middleware.js';
import { validate } from '../../middleware/validation.middleware.js';
import { createWriteRateLimiter } from '../../middleware/rate-limit.middleware.js';
import { createPersonEventEmitter } from '../webhooks/outbound.service.js';
import { createPeopleController } from './people.controller.js';
import { createPeopleService } from './people.service.js';
import {
  completeEngagementSchema,
  createPersonSchema,
  peopleQuerySchema,
  personIdOrSlugParamsSchema,
  personIdParamsSchema,
  personSlugParamsSchema,
  restorePersonSchema,
  updatePersonSchema,
} from './people.schemas.js';

export function createPeopleRoutes(db: DbClient): Router {
  const router = Router();
  const audit = createAuditLogger(db);
  const service = createPeopleService(db, audit, createPersonEventEmitter(db));
  const controller = createPeopleController(service);
  const writeLimiter = createWriteRateLimiter();
  const adminGuard = [requireApiKey(db), requireEditorOrAdmin()];

  router.get('/', validate({ query: peopleQuerySchema }), asyncHandler(controller.list));

  // Public alumni directory grouped by former team (spec sections 8/10).
  // Registered before '/:idOrSlug' so 'alumni' is not treated as a slug.
  router.get('/alumni', asyncHandler(controller.listAlumni));

  router.get(
    '/slug/:slug',
    validate({ params: personSlugParamsSchema }),
    asyncHandler(controller.getBySlug),
  );

  router.get(
    '/:idOrSlug',
    validate({ params: personIdOrSlugParamsSchema }),
    asyncHandler(controller.getByIdOrSlug),
  );

  router.post(
    '/',
    writeLimiter,
    ...adminGuard,
    validate({ body: createPersonSchema }),
    asyncHandler(controller.create),
  );

  router.patch(
    '/:id',
    writeLimiter,
    ...adminGuard,
    validate({ params: personIdParamsSchema, body: updatePersonSchema }),
    asyncHandler(controller.update),
  );

  router.delete(
    '/:id',
    writeLimiter,
    ...adminGuard,
    validate({ params: personIdParamsSchema }),
    asyncHandler(controller.remove),
  );

  router.post(
    '/:id/complete-engagement',
    writeLimiter,
    ...adminGuard,
    validate({ params: personIdParamsSchema, body: completeEngagementSchema }),
    asyncHandler(controller.completeEngagement),
  );

  router.post(
    '/:id/restore',
    writeLimiter,
    ...adminGuard,
    validate({ params: personIdParamsSchema, body: restorePersonSchema }),
    asyncHandler(controller.restore),
  );

  router.post(
    '/:id/new-engagement',
    writeLimiter,
    ...adminGuard,
    validate({ params: personIdParamsSchema, body: restorePersonSchema }),
    asyncHandler(controller.newEngagement),
  );

  router.get(
    '/:id/engagements',
    ...adminGuard,
    validate({ params: personIdParamsSchema }),
    asyncHandler(controller.listEngagements),
  );

  return router;
}

/**
 * Top-level alias for the spec-listed GET /api/v1/alumni, served by the
 * same public controller as /api/v1/people/alumni.
 */
export function createPeopleAlumniRoutes(db: DbClient): Router {
  const audit = createAuditLogger(db);
  const service = createPeopleService(db, audit);
  const controller = createPeopleController(service);
  const router = Router();
  router.get('/', asyncHandler(controller.listAlumni));
  return router;
}