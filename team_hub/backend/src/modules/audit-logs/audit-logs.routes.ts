import { Router } from 'express';
import type { DbClient } from '../../database/client.js';
import { asyncHandler } from '../../shared/utils/async-handler.js';
import { requireApiKey } from '../../middleware/auth.middleware.js';
import { requireAdmin } from '../../middleware/authorization.middleware.js';
import { validate } from '../../middleware/validation.middleware.js';
import { createAuditLogsController } from './audit-logs.controller.js';
import { createAuditLogsService } from './audit-logs.service.js';
import { auditLogsQuerySchema } from './audit-logs.schemas.js';

/**
 * Read-only view over the audit trail. There is intentionally no create,
 * update or delete route here: the log is written exclusively by the rest of
 * the system and must never be mutable through the API.
 */
export function createAuditLogsRoutes(db: DbClient): Router {
  const router = Router();
  const service = createAuditLogsService(db);
  const controller = createAuditLogsController(service);

  router.get(
    '/',
    requireApiKey(db),
    requireAdmin(),
    validate({ query: auditLogsQuerySchema }),
    asyncHandler(controller.list),
  );

  return router;
}