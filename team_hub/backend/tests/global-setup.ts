import dotenv from 'dotenv';
import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import path from 'node:path';
import fs from 'node:fs';

/**
 * Test database bootstrap.
 *
 * 1. Applies pending Drizzle migrations to the test SQLite database.
 * 2. Resets every table so each test run starts from a clean schema.
 *
 * Loads .env.test first; falls back to .env if .env.test is missing.
 */
const testEnv = dotenv.config({ path: '.env.test' });
if (!testEnv.parsed) {
  dotenv.config();
}

export default async function globalSetup(): Promise<void> {
  const database =
    process.env.DB_TEST_NAME ?? process.env.NODE_ENV === 'test'
      ? 'teamhub-tests.db'
      : 'teamhub.db';

  const dbDir = process.env.SQLITE_DB_DIR || './data';
  const dbPath = path.resolve(dbDir, database);

  // Ensure the data directory exists
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  console.log(`[global-setup] Database: ${dbPath}`);

  const connection = new Database(dbPath);
  connection.pragma('journal_mode = WAL');
  connection.pragma('foreign_keys = ON');

  const db = drizzle(connection);
  await migrate(db, { migrationsFolder: './drizzle' });

  const tables = [
    'audit_logs',
    'admin_users',
    'outbound_webhook_deliveries',
    'webhook_events',
    'media',
    'people',
    'groups',
    'teams',
    'categories',
    'university_regions',
    'university_countries',
    'university_partners',
    'engagements',
  ];

  connection.pragma('foreign_keys = OFF');
  for (const table of tables) {
    connection.exec(`DELETE FROM "${table}"`);
  }
  connection.pragma('foreign_keys = ON');

  connection.close();
}
