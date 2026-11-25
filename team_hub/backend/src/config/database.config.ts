import path from 'node:path';
import { getEnv } from './env.js';

export interface DatabaseConfig {
  dbPath: string;
}

/**
 * Builds the SQLite database path from the environment.
 *
 * If DATABASE_URL starts with "file:", it uses that path.
 * Otherwise falls back to the configured db path.
 */
export function getDbConfig(
  overrides: { database?: string } = {},
): DatabaseConfig {
  const env = getEnv();

  if (overrides.database) {
    return { dbPath: overrides.database };
  }

  if (env.DATABASE_URL && env.DATABASE_URL.startsWith('file:')) {
    const filePath = env.DATABASE_URL.replace('file:', '');
    return { dbPath: path.resolve(filePath) };
  }

  const dbDir = path.resolve(env.SQLITE_DB_DIR || './data');
  const dbName = env.NODE_ENV === 'test'
    ? (env.DB_TEST_NAME || 'teamhub-tests.db')
    : (env.DB_NAME || 'teamhub.db');

  return { dbPath: path.join(dbDir, dbName) };
}
