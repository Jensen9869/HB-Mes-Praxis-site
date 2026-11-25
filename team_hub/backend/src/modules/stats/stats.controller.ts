import type { Request, Response } from 'express';
import { apiSuccess } from '../../shared/http/api-response.js';
import { HttpStatus } from '../../shared/constants/http-status.js';
import type { StatsService } from './stats.service.js';

export function createStatsController(service: StatsService) {
  async function getStats(_req: Request, res: Response) {
    const stats = await service.getStats();
    res.status(HttpStatus.OK).json(apiSuccess(stats));
  }

  return { getStats };
}