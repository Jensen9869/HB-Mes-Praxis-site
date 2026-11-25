import type { Request, Response } from 'express';
import { apiSuccess } from '../../shared/http/api-response.js';
import { HttpStatus } from '../../shared/constants/http-status.js';
import type { AuditLogsService } from './audit-logs.service.js';
import type { AuditLogsQueryInput } from './audit-logs.schemas.js';

export function createAuditLogsController(service: AuditLogsService) {
  async function list(req: Request, res: Response) {
    const result = await service.list(
      req.query as unknown as AuditLogsQueryInput,
    );
    res.status(HttpStatus.OK).json(apiSuccess(result));
  }

  return { list };
}