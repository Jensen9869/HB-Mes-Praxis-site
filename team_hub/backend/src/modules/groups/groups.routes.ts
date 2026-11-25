import { Router } from 'express';
import type { DbClient } from '../../database/client.js';

import { createAuditLogger } from '../../shared/utils/audit.js';
import { asyncHandler } from '../../shared/utils/async-handler.js';
import { requireApiKey } from '../../middleware/auth.middleware.js';
import { requireEditorOrAdmin } from '../../middleware/authorization.middleware.js';
import { validate } from '../../middleware/validation.middleware.js';
import { createWriteRateLimiter } from '../../middleware/rate-limit.middleware.js';
import { createGroupsController } from './groups.controller.js';
import { createGroupsService } from './groups.service.js';
import {
  createGroupSchema,
  groupIdOrSlugParamsSchema,
  groupIdParamsSchema,
  groupQuerySchema,
  groupSlugParamsSchema,
  updateGroupSchema,
} from './groups.schemas.js';

export function createGroupsRoutes(db: DbClient): Router {
  const router = Router();
  const audit = createAuditLogger(db);
  const service = createGroupsService(db, audit);
  const controller = createGroupsController(service);
  const writeLimiter = createWriteRateLimiter();
  const adminGuard = [requireApiKey(db), requireEditorOrAdmin()];

  router.get(
    '/',
    validate({ query: groupQuerySchema }),
    asyncHandler(controller.list),
  );

router.get(
    '/slug/:slug',
    validate({ params: groupSlugParamsSchema }),
    asyncHandler(controller.getBySlug),
  );

  router.get(
    '/:idOrSlug',
    validate({ params: groupIdOrSlugParamsSchema }),
    asyncHandler(controller.getByIdOrSlug),
  );

  router.post(
    '/',
    writeLimiter,
    ...adminGuard,
    validate({ body: createGroupSchema }),
    asyncHandler(controller.create),
  );

  router.patch(
    '/:id',
    writeLimiter,
    ...adminGuard,
    validate({ params: groupIdParamsSchema, body: updateGroupSchema }),
    asyncHandler(controller.update),
  );

  router.delete(
    '/:id',
    writeLimiter,
    ...adminGuard,
    validate({ params: groupIdParamsSchema }),
    asyncHandler(controller.remove),
  );

  return router;
}

