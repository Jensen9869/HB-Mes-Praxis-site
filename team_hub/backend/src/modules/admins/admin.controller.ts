import type { Request, Response } from 'express';
import { apiSuccess } from '../../shared/http/api-response.js';
import { HttpStatus } from '../../shared/constants/http-status.js';
import type { AdminService, RequestMeta } from './admin.service.js';
import type { CreateAdminInput, UpdateAdminInput } from './admin.schemas.js';

function requestMeta(req: Request): RequestMeta {
  return {
    ip: req.ip,
    userAgent: req.get('user-agent')?.slice(0, 255),
  };
}

export function createAdminController(service: AdminService) {
  async function list(_req: Request, res: Response) {
    const result = await service.list();
    res.status(HttpStatus.OK).json(apiSuccess(result));
  }

  async function create(req: Request, res: Response) {
    const result = await service.create(
      req.body as CreateAdminInput,
      res.locals.auth!,
      requestMeta(req),
    );
    res.status(HttpStatus.CREATED).json(apiSuccess(result));
  }

  async function update(req: Request, res: Response) {
    const { id } = req.params as unknown as { id: string };
    const result = await service.update(
      Number(id),
      req.body as UpdateAdminInput,
      res.locals.auth!,
      requestMeta(req),
    );
    res.status(HttpStatus.OK).json(apiSuccess(result));
  }

  async function remove(req: Request, res: Response) {
    const { id } = req.params as unknown as { id: string };
    await service.remove(Number(id), res.locals.auth!, requestMeta(req));
    res.status(HttpStatus.OK).json(apiSuccess({ deleted: true, id: Number(id) }));
  }

  async function resetPassword(req: Request, res: Response) {
    const { id } = req.params as unknown as { id: string };
    const result = await service.resetPassword(
      Number(id),
      res.locals.auth!,
      requestMeta(req),
    );
    res.status(HttpStatus.OK).json(apiSuccess(result));
  }

  return { list, create, update, remove, resetPassword };
}