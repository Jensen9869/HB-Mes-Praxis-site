import type { Request, Response } from 'express';
import { apiSuccess } from '../../shared/http/api-response.js';
import { HttpStatus } from '../../shared/constants/http-status.js';
import { getEnv } from '../../config/env.js';
import type { MediaService } from './media.service.js';

export function createMediaController(service: MediaService) {
  async function upload(req: Request, res: Response) {
    const actor = res.locals.auth?.principal ?? 'api';
    const baseUrl =
      getEnv().PUBLIC_BASE_URL?.trim() || `${req.protocol}://${req.get('host')}`;
    const altText =
      typeof req.body.altText === 'string' && req.body.altText.trim()
        ? req.body.altText.trim().slice(0, 255)
        : null;
    const record = await service.upload(req.file, altText, actor, baseUrl);
    res.status(HttpStatus.CREATED).json(apiSuccess(record));
  }

  async function list(req: Request, res: Response) {
    const result = await service.list(req.query as Record<string, unknown>);
    res.status(HttpStatus.OK).json(apiSuccess(result.data, result.meta));
  }

  async function getById(req: Request, res: Response) {
    const { id } = req.params as unknown as { id: string };
    const record = await service.getById(Number(id));
    res.status(HttpStatus.OK).json(apiSuccess(record));
  }

  async function remove(req: Request, res: Response) {
    const { id } = req.params as unknown as { id: string };
    const actor = res.locals.auth?.principal ?? 'api';
    await service.remove(Number(id), actor);
    res.status(HttpStatus.OK).json(apiSuccess({ deleted: true, id: Number(id) }));
  }

  return { upload, list, getById, remove };
}