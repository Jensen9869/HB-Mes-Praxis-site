import { Router } from 'express';
import type { DbClient } from '../../database/client.js';

import { createAuditLogger } from '../../shared/utils/audit.js';
import { asyncHandler } from '../../shared/utils/async-handler.js';
import { createPeopleService } from '../people/people.service.js';
import { validate } from '../../middleware/validation.middleware.js';
import { verifyWebhookSignature } from '../../middleware/webhook.middleware.js';
import { createWriteRateLimiter } from '../../middleware/rate-limit.middleware.js';
import { createWebhooksController } from './webhooks.controller.js';
import { createWebhooksService } from './webhooks.service.js';
import { webhookPersonSchema } from './webhooks.schemas.js';

export function createWebhooksRoutes(db: DbClient): Router {
  const router = Router();
  const audit = createAuditLogger(db);
  const peopleService = createPeopleService(db, audit);
  const service = createWebhooksService(db, peopleService);
  const controller = createWebhooksController(service);
  const writeLimiter = createWriteRateLimiter();

  router.post(
    '/people',
    writeLimiter,
    verifyWebhookSignature(),
    validate({ body: webhookPersonSchema }),
    asyncHandler(controller.people),
  );

  return router;
}

