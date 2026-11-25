import { drizzle as drizzleBetterSqlite3 } from 'drizzle-orm/better-sqlite3';
import { drizzle as drizzleD1 } from 'drizzle-orm/d1';
import Database from 'better-sqlite3';
import * as schema from './schema/index.js';
import { getDbConfig } from '../config/database.config.js';
import { createD1HttpClient, type D1HttpClient } from './d1-http-client.js';

export type DbClient = ReturnType<typeof drizzleBetterSqlite3<typeof schema>>;

export interface DbClientOptions {
  database?: string;
  d1?: any; // Native D1 binding from Workers env
}

export interface DbHandle {
  db: DbClient;
  sqlite?: Database.Database;
  d1?: D1HttpClient;
}

function isD1Configured(): boolean {
  // Tests always use local SQLite — never D1
  if (process.env.NODE_ENV === 'test') return false;
  return Boolean(
    process.env.CLOUDFLARE_ACCOUNT_ID &&
    process.env.CLOUDFLARE_API_TOKEN &&
    process.env.D1_DATABASE_ID,
  );
}

/**
 * Creates a Drizzle client backed by a better-sqlite3 database (local dev).
 */
export function createDbClient(options: DbClientOptions = {}): DbHandle {
  // If a native D1 binding is provided (Workers runtime), use it directly
  if (options.d1) {
    const db = drizzleD1(options.d1, { schema }) as unknown as DbClient;
    return { db, d1: options.d1 };
  }
  if (isD1Configured()) {
    return createD1DbClient();
  }
  const config = getDbConfig(options);
  const sqlite = new Database(config.dbPath);
  sqlite.pragma('journal_mode = WAL');
  sqlite.pragma('foreign_keys = ON');
  const db = drizzleBetterSqlite3(sqlite, { schema });
  return { db, sqlite };
}

/**
 * Creates a Drizzle client backed by Cloudflare D1 via REST API.
 */
export function createD1DbClient(): DbHandle {
  const client = createD1HttpClient({
    accountId: process.env.CLOUDFLARE_ACCOUNT_ID!,
    apiToken: process.env.CLOUDFLARE_API_TOKEN!,
    databaseId: process.env.D1_DATABASE_ID!,
  });
  const db = drizzleD1(client as any, { schema }) as unknown as DbClient;
  return { db, d1: client };
}

/** Verifies the database connection is alive. */
export function pingDb(db: DbClient): void {
  db.all(/* sql */ `SELECT 1`);
}

/** Gracefully closes the database. */
export function closeDb(handle: DbHandle): void {
  handle.sqlite?.close();
}
