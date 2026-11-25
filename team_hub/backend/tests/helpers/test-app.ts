import type { Express } from 'express';
import type { DbHandle } from '../../src/database/client.js';
import { createDbClient } from '../../src/database/client.js';
import { createApp } from '../../src/app.js';
import { ensureBootstrapAdmin } from '../../src/database/bootstrap-admin.js';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';

export interface TestApp {
  app: Express;
  handle: DbHandle;
}

export const TEST_DB_NAME =
  process.env.DB_TEST_NAME ?? process.env.DB_NAME ?? 'teamhub-tests.db';

/** Builds an app wired to the test database. */
export async function createTestApp(): Promise<TestApp> {
  const handle = createDbClient({ database: TEST_DB_NAME });
  await migrate(handle.db, { migrationsFolder: './drizzle' });
  const app = createApp(handle.db);
  await ensureBootstrapAdmin(handle.db);
  return { app, handle };
}

const ALL_TABLES = [
  'audit_logs',
  'admin_users',
  'outbound_webhook_deliveries',
  'webhook_events',
  'media',
  'engagements',
  'people',
  'groups',
  'teams',
  'categories',
  'university_regions',
  'university_countries',
  'university_partners',
];

/** Empties every table so each test file starts from a clean state. */
export async function resetAllTables(handle: DbHandle): Promise<void> {
  handle.sqlite.pragma('foreign_keys = OFF');
  for (const table of ALL_TABLES) {
    handle.sqlite.exec(`DELETE FROM "${table}"`);
  }
  handle.sqlite.pragma('foreign_keys = ON');
  await ensureBootstrapAdmin(handle.db);
}
