import { sql } from 'drizzle-orm';
import type { DbClient } from '../../database/client.js';

export interface HealthReport {
  status: 'ok' | 'degraded';
  uptime: number;
  timestamp: string;
  database: 'up' | 'down';
  version: string;
}

export function createHealthService(db: DbClient) {
  async function check(): Promise<HealthReport> {
    let database: 'up' | 'down' = 'up';
    try {
      db.all(sql`SELECT 1`);
    } catch {
      database = 'down';
    }

    return {
      status: database === 'up' ? 'ok' : 'degraded',
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      database,
      version: 'v1',
    };
  }

  return { check };
}