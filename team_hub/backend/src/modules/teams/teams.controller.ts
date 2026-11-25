import type { Request, Response } from 'express';
import { apiSuccess } from '../../shared/http/api-response.js';
import { HttpStatus } from '../../shared/constants/http-status.js';
import type { TeamsService } from './teams.service.js';

export function createTeamsController(service: TeamsService) {
  async function list(_req: Request, res: Response) {
    const teams = await service.list();
    res.status(HttpStatus.OK).json(apiSuccess(teams));
  }

  async function getBySlug(req: Request, res: Response) {
    const { slug } = req.params as unknown as { slug: string };
    const team = await service.getBySlug(slug);
    res.status(HttpStatus.OK).json(apiSuccess(team));
  }

  async function create(req: Request, res: Response) {
    const actor = res.locals.auth?.principal ?? 'api';
    const team = await service.create(req.body, actor);
    res.status(HttpStatus.CREATED).json(apiSuccess(team));
  }

  async function update(req: Request, res: Response) {
    const { id } = req.params as unknown as { id: string };
    const actor = res.locals.auth?.principal ?? 'api';
    const team = await service.update(Number(id), req.body, actor);
    res.status(HttpStatus.OK).json(apiSuccess(team));
  }

  async function remove(req: Request, res: Response) {
    const { id } = req.params as unknown as { id: string };
    const actor = res.locals.auth?.principal ?? 'api';
    await service.remove(Number(id), actor);
    res.status(HttpStatus.OK).json(apiSuccess({ deleted: true, id: Number(id) }));
  }

  return { list, getBySlug, create, update, remove };
}