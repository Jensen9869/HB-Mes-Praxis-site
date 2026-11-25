import { afterEach, describe, expect, it, vi } from 'vitest';
import path from 'node:path';

/**
 * getDbConfig resolves the SQLite database path from the environment.
 *
 * Behaviours:
 *  - DATABASE_URL starting with "file:" uses that path directly.
 *  - Otherwise resolves to SQLITE_DB_DIR/DB_NAME (or teamhub.db default).
 *  - In test mode uses DB_TEST_NAME (or teamhub-tests.db default).
 */

const ORIGINAL_ENV = { ...process.env };

const DB_KEYS_TO_CLEAR = [
  'DATABASE_URL',
  'DB_NAME',
  'DB_TEST_NAME',
  'SQLITE_DB_DIR',
  'NODE_ENV',
];

async function loadDbConfigWith(env: Record<string, string>) {
  vi.resetModules();
  for (const key of DB_KEYS_TO_CLEAR) {
    delete process.env[key];
  }
  Object.assign(process.env, env);
  const mod = await import('../../src/config/database.config.js');
  return mod.getDbConfig();
}

afterEach(() => {
  process.env = { ...ORIGINAL_ENV };
});

describe('getDbConfig', () => {
  it('uses DATABASE_URL file: path directly', async () => {
    const config = await loadDbConfigWith({
      NODE_ENV: 'development',
      DATABASE_URL: 'file:./custom/path/teamhub.db',
    });

    expect(config.dbPath).toContain('teamhub.db');
  });

  it('falls back to SQLITE_DB_DIR and DB_NAME when DATABASE_URL is unset', async () => {
    const config = await loadDbConfigWith({
      NODE_ENV: 'development',
      DB_NAME: 'myapp.db',
      SQLITE_DB_DIR: '/tmp/data',
    });

    expect(config.dbPath).toBe(path.resolve('/tmp/data', 'myapp.db'));
  });

  it('uses DB_TEST_NAME in test mode', async () => {
    const config = await loadDbConfigWith({
      NODE_ENV: 'test',
      DB_TEST_NAME: 'teamhub-tests.db',
    });

    expect(config.dbPath).toContain('teamhub-tests.db');
  });

  it('uses default db path when nothing is configured', async () => {
    const config = await loadDbConfigWith({
      NODE_ENV: 'development',
    });

    expect(config.dbPath).toContain('teamhub.db');
  });
});
