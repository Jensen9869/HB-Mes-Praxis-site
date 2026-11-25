import type { Request, Response } from 'express';
import { apiSuccess } from '../../shared/http/api-response.js';
import { HttpStatus } from '../../shared/constants/http-status.js';
import type { WebhooksService } from './webhooks.service.js';

export function createWebhooksController(service: WebhooksService) {
  async function people(req: Request, res: Response) {
    // Signature verification already passed in middleware; body was validated.
    const result = await service.processPersonWebhook(req.body);
    res.status(HttpStatus.OK).json(
      apiSuccess({
        accepted: true,
        duplicate: result.duplicate,
        warnings: result.warnings,
        person: result.person,
      }),
    );
  }

  return { people };
}