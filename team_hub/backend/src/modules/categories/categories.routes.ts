import { Router, type Request, type Response, type NextFunction } from 'express';
import type { DbClient } from '../../database/client.js';

import { createAuditLogger } from '../../shared/utils/audit.js';
import { asyncHandler } from '../../shared/utils/async-handler.js';
import { requireApiKey } from '../../middleware/auth.middleware.js';
import { requireEditorOrAdmin } from '../../middleware/authorization.middleware.js';
import { validate } from '../../middleware/validation.middleware.js';
import { createWriteRateLimiter } from '../../middleware/rate-limit.middleware.js';
import { createCategoriesController } from './categories.controller.js';
import { createCategoriesService } from './categories.service.js';
import {
  categoryIdParamsSchema,
  categorySlugParamsSchema,
  createCategorySchema,
  updateCategorySchema,
} from './categories.schemas.js';

export function createCategoriesRoutes(db: DbClient): Router {
  const router = Router();
  const audit = createAuditLogger(db);
  const service = createCategoriesService(db, audit);
  const controller = createCategoriesController(service);
  const writeLimiter = createWriteRateLimiter();
  const adminGuard = [requireApiKey(db), requireEditorOrAdmin()];

  router.get(
    '/',
    (req: Request, _res: Response, next: NextFunction) => {
      // Listing hidden categories (e.g. BM Employees) requires admin auth.
if (req.query.includeHidden === 'true') {
        requireApiKey(db)(req, _res, next);
        return;
      }
      next();
    },
    asyncHandler(controller.list),
  );

router.get(
    '/slug/:slug',
    validate({ params: categorySlugParamsSchema }),
    asyncHandler(controller.getBySlug),
  );

  router.get(
    '/:slug',
    validate({ params: categorySlugParamsSchema }),
    asyncHandler(controller.getBySlug),
  );

  router.post(
    '/',
    writeLimiter,
    ...adminGuard,
    validate({ body: createCategorySchema }),
    asyncHandler(controller.create),
  );

  router.patch(
    '/:id',
    writeLimiter,
    ...adminGuard,
    validate({ params: categoryIdParamsSchema, body: updateCategorySchema }),
    asyncHandler(controller.update),
  );

  router.delete(
    '/:id',
    writeLimiter,
    ...adminGuard,
    validate({ params: categoryIdParamsSchema }),
    asyncHandler(controller.remove),
  );

  return router;
}

