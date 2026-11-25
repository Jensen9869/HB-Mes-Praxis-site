import { Router } from 'express';
import type { DbClient } from '../../database/client.js';
import { createAuditLogger } from '../../shared/utils/audit.js';
import { createEmailService } from '../../shared/utils/email.js';
import { asyncHandler } from '../../shared/utils/async-handler.js';
import { requireApiKey } from '../../middleware/auth.middleware.js';
import { requireAdmin } from '../../middleware/authorization.middleware.js';
import { validate } from '../../middleware/validation.middleware.js';
import { createWriteRateLimiter } from '../../middleware/rate-limit.middleware.js';
import { createAdminController } from './admin.controller.js';
import { createAdminService } from './admin.service.js';
import {
  adminIdParamsSchema,
  createAdminSchema,
  updateAdminSchema,
} from './admin.schemas.js';

export function createAdminRoutes(db: DbClient): Router {
  const router = Router();
  const audit = createAuditLogger(db);
  const email = createEmailService();
  const service = createAdminService(db, audit, email);
  const controller = createAdminController(service);
  const writeLimiter = createWriteRateLimiter();
  const adminGuard = [requireApiKey(db), requireAdmin()];

  router.get('/', ...adminGuard, asyncHandler(controller.list));

  router.post(
    '/',
    writeLimiter,
    ...adminGuard,
    validate({ body: createAdminSchema }),
    asyncHandler(controller.create),
  );

  router.patch(
    '/:id',
    writeLimiter,
    ...adminGuard,
    validate({ params: adminIdParamsSchema, body: updateAdminSchema }),
    asyncHandler(controller.update),
  );

  router.delete(
    '/:id',
    writeLimiter,
    ...adminGuard,
    validate({ params: adminIdParamsSchema }),
    asyncHandler(controller.remove),
  );

  router.post(
    '/:id/reset-password',
    writeLimiter,
    ...adminGuard,
    validate({ params: adminIdParamsSchema }),
    asyncHandler(controller.resetPassword),
  );

  return router;
}