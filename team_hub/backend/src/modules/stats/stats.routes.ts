import { Router } from 'express';
import type { DbClient } from '../../database/client.js';
import { asyncHandler } from '../../shared/utils/async-handler.js';
import { createStatsController } from './stats.controller.js';
import { createStatsService } from './stats.service.js';

export function createStatsRoutes(db: DbClient): Router {
  const router = Router();
  const service = createStatsService(db);
  const controller = createStatsController(service);

  router.get('/', asyncHandler(controller.getStats));

  return router;
}