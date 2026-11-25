import { Router } from 'express';
import type { DbClient } from '../../database/client.js';
import { asyncHandler } from '../../shared/utils/async-handler.js';
import { createHealthController } from './health.controller.js';

export function createHealthRoutes(db: DbClient): Router {
  const router = Router();
  const controller = createHealthController(db);

  router.get('/', asyncHandler(controller.check));

  return router;
}