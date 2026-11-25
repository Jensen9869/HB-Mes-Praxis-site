import type { Request, Response } from 'express';
import { apiSuccess } from '../../shared/http/api-response.js';
import { HttpStatus } from '../../shared/constants/http-status.js';
import type { GroupsService } from './groups.service.js';
import type { GroupQueryInput } from './groups.schemas.js';

export function createGroupsController(service: GroupsService) {
  async function list(req: Request, res: Response) {
    const groups = await service.list(req.query as GroupQueryInput);
    res.status(HttpStatus.OK).json(apiSuccess(groups));
  }

  async function getById(req: Request, res: Response) {
    const { id } = req.params as unknown as { id: string };
    const group = await service.getById(Number(id));
    res.status(HttpStatus.OK).json(apiSuccess(group));
  }

  async function getBySlug(req: Request, res: Response) {
    const { slug } = req.params as unknown as { slug: string };
    const group = await service.getBySlug(slug);
    res.status(HttpStatus.OK).json(apiSuccess(group));
  }

  async function getByIdOrSlug(req: Request, res: Response) {
    const { idOrSlug } = req.params as unknown as { idOrSlug: string };
    const group = await service.getByIdOrSlug(idOrSlug);
    res.status(HttpStatus.OK).json(apiSuccess(group));
  }

  async function create(req: Request, res: Response) {
    const actor = res.locals.auth?.principal ?? 'api';
    const group = await service.create(req.body, actor);
    res.status(HttpStatus.CREATED).json(apiSuccess(group));
  }

  async function update(req: Request, res: Response) {
    const { id } = req.params as unknown as { id: string };
    const actor = res.locals.auth?.principal ?? 'api';
    const group = await service.update(Number(id), req.body, actor);
    res.status(HttpStatus.OK).json(apiSuccess(group));
  }

  async function remove(req: Request, res: Response) {
    const { id } = req.params as unknown as { id: string };
    const actor = res.locals.auth?.principal ?? 'api';
    await service.remove(Number(id), actor);
    res.status(HttpStatus.OK).json(apiSuccess({ deleted: true, id: Number(id) }));
  }

  return { list, getById, getBySlug, getByIdOrSlug, create, update, remove };
}