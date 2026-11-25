import type { Request, Response } from 'express';
import { apiSuccess } from '../../shared/http/api-response.js';
import { HttpStatus } from '../../shared/constants/http-status.js';
import type { CategoriesService } from './categories.service.js';

export function createCategoriesController(service: CategoriesService) {
  async function list(req: Request, res: Response) {
    const includeHidden = req.query.includeHidden === 'true';
    const categories = await service.list({ includeHidden });
    res.status(HttpStatus.OK).json(apiSuccess(categories));
  }

  async function getBySlug(req: Request, res: Response) {
    const { slug } = req.params as unknown as { slug: string };
    const category = await service.getBySlug(slug);
    res.status(HttpStatus.OK).json(apiSuccess(category));
  }

  async function create(req: Request, res: Response) {
    const actor = res.locals.auth?.principal ?? 'api';
    const category = await service.create(req.body, actor);
    res.status(HttpStatus.CREATED).json(apiSuccess(category));
  }

  async function update(req: Request, res: Response) {
    const { id } = req.params as unknown as { id: string };
    const actor = res.locals.auth?.principal ?? 'api';
    const category = await service.update(Number(id), req.body, actor);
    res.status(HttpStatus.OK).json(apiSuccess(category));
  }

  async function remove(req: Request, res: Response) {
    const { id } = req.params as unknown as { id: string };
    const actor = res.locals.auth?.principal ?? 'api';
    await service.remove(Number(id), actor);
    res.status(HttpStatus.OK).json(apiSuccess({ deleted: true, id: Number(id) }));
  }

  return { list, getBySlug, create, update, remove };
}