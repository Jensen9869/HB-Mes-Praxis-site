import { Router } from 'express';
import type { DbClient } from '../database/client.js';
import { createTeamsRoutes } from '../modules/teams/teams.routes.js';
import { createGroupsRoutes } from '../modules/groups/groups.routes.js';
import { createPeopleRoutes, createPeopleAlumniRoutes } from '../modules/people/people.routes.js';
import { createCategoriesRoutes } from '../modules/categories/categories.routes.js';
import { createMediaRoutes } from '../modules/media/media.routes.js';
import { createWebhooksRoutes } from '../modules/webhooks/webhooks.routes.js';
import { createHealthRoutes } from '../modules/health/health.routes.js';
import { createStatsRoutes } from '../modules/stats/stats.routes.js';
import { createAuthRoutes } from '../modules/auth/auth.routes.js';
import { createAdminRoutes } from '../modules/admins/admin.routes.js';
import { createAuditLogsRoutes } from '../modules/audit-logs/audit-logs.routes.js';
import { createUniversityPartnersRoutes } from '../modules/university-partners/university-partners.routes.js';

export function createApiRoutes(db: DbClient, mediaBucket?: R2Bucket): Router {
  const router = Router();

  router.use('/teams', createTeamsRoutes(db));
  router.use('/groups', createGroupsRoutes(db));
  router.use('/people', createPeopleRoutes(db));
  router.use('/alumni', createPeopleAlumniRoutes(db));
  router.use('/categories', createCategoriesRoutes(db));
  router.use('/media', createMediaRoutes(db, mediaBucket));
  router.use('/webhooks', createWebhooksRoutes(db));
  router.use('/health', createHealthRoutes(db));
  router.use('/stats', createStatsRoutes(db));
  router.use('/auth', createAuthRoutes(db));
  router.use('/admin/admins', createAdminRoutes(db));
  router.use('/admin/audit-logs', createAuditLogsRoutes(db));
  router.use('/university-partners', createUniversityPartnersRoutes(db));

  return router;
}