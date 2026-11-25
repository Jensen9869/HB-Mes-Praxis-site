import { Router } from 'express';
import type { DbClient } from '../../database/client.js';

import { createAuditLogger } from '../../shared/utils/audit.js';
import { asyncHandler } from '../../shared/utils/async-handler.js';
import { requireApiKey } from '../../middleware/auth.middleware.js';
import { requireEditorOrAdmin } from '../../middleware/authorization.middleware.js';
import { validate } from '../../middleware/validation.middleware.js';
import { createWriteRateLimiter } from '../../middleware/rate-limit.middleware.js';
import { createUploadMiddleware } from '../../middleware/upload.middleware.js';
import { createMediaController } from './media.controller.js';
import { createMediaService } from './media.service.js';
import { createMediaRepository } from './media.repository.js';
import { createStorageService } from './storage.service.js';
import { mediaIdParamsSchema, mediaQuerySchema } from './media.schemas.js';

export function createMediaRoutes(db: DbClient, mediaBucket?: R2Bucket): Router {
  const router = Router();
  const audit = createAuditLogger(db);
  const repo = createMediaRepository(db);
  const storage = createStorageService(mediaBucket);
  const service = createMediaService(repo, storage, audit);
  const controller = createMediaController(service);
  const upload = createUploadMiddleware();
  const writeLimiter = createWriteRateLimiter();
  const adminGuard = [requireApiKey(db), requireEditorOrAdmin()];

router.post(
  '/',
  writeLimiter,
  ...adminGuard,
  upload.single,
  asyncHandler(controller.upload),
);

  router.get(
    '/',
    ...adminGuard,
    validate({ query: mediaQuerySchema }),
    asyncHandler(controller.list),
  );

  router.get(
    '/:id',
    ...adminGuard,
    validate({ params: mediaIdParamsSchema }),
    asyncHandler(controller.getById),
  );

  router.delete(
    '/:id',
    writeLimiter,
    ...adminGuard,
    validate({ params: mediaIdParamsSchema }),
    asyncHandler(controller.remove),
  );

  return router;
}

