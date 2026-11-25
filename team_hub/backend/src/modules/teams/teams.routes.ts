import { Router } from 'express';
import type { DbClient } from '../../database/client.js';

import { createAuditLogger } from '../../shared/utils/audit.js';
import { asyncHandler } from '../../shared/utils/async-handler.js';
import { requireApiKey } from '../../middleware/auth.middleware.js';
import { requireEditorOrAdmin } from '../../middleware/authorization.middleware.js';
import { validate } from '../../middleware/validation.middleware.js';
import { createWriteRateLimiter } from '../../middleware/rate-limit.middleware.js';
import { createTeamsController } from './teams.controller.js';
import { createTeamsService } from './teams.service.js';
import {
  createTeamSchema,
  teamIdParamsSchema,
  teamSlugParamsSchema,
  updateTeamSchema,
} from './teams.schemas.js';

export function createTeamsRoutes(db: DbClient): Router {
  const router = Router();
  const audit = createAuditLogger(db);
  const service = createTeamsService(db, audit);
  const controller = createTeamsController(service);
  const writeLimiter = createWriteRateLimiter();
  const adminGuard = [requireApiKey(db), requireEditorOrAdmin()];

  router.get('/', asyncHandler(controller.list));

  router.get(
    '/:slug',
    validate({ params: teamSlugParamsSchema }),
    asyncHandler(controller.getBySlug),
  );

  router.post(
    '/',
    writeLimiter,
    ...adminGuard,
    validate({ body: createTeamSchema }),
    asyncHandler(controller.create),
  );

  router.patch(
    '/:id',
    writeLimiter,
    ...adminGuard,
    validate({ params: teamIdParamsSchema, body: updateTeamSchema }),
    asyncHandler(controller.update),
  );

  router.delete(
    '/:id',
    writeLimiter,
    ...adminGuard,
    validate({ params: teamIdParamsSchema }),
    asyncHandler(controller.remove),
  );

  return router;
}

