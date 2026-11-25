import type { Request, Response } from 'express';
import type { DbClient } from '../../database/client.js';
import { createHealthService } from './health.service.js';

export function createHealthController(db: DbClient) {
  const service = createHealthService(db);

  async function check(_req: Request, res: Response) {
    const report = await service.check();
    const status = report.status === 'ok' ? 200 : 503;
    res.status(status).json({ success: true, data: report });
  }

  return { check };
}

export type HealthController = ReturnType<typeof createHealthController>;