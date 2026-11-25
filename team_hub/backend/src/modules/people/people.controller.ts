import type { Request, Response } from 'express';
import { apiSuccess } from '../../shared/http/api-response.js';
import { HttpStatus } from '../../shared/constants/http-status.js';
import type { PeopleService } from './people.service.js';
import type { PeopleQueryInput } from './people.schemas.js';

export function createPeopleController(service: PeopleService) {
  async function list(req: Request, res: Response) {
    const result = await service.list(
      req.query as unknown as PeopleQueryInput,
    );
    res.status(HttpStatus.OK).json(apiSuccess(result));
  }

  async function getById(req: Request, res: Response) {
    const { id } = req.params as unknown as { id: string };
    const person = await service.getById(Number(id));
    res.status(HttpStatus.OK).json(apiSuccess(person));
  }

  async function getBySlug(req: Request, res: Response) {
    const { slug } = req.params as unknown as { slug: string };
    const person = await service.getBySlug(slug);
    res.status(HttpStatus.OK).json(apiSuccess(person));
  }

  async function getByIdOrSlug(req: Request, res: Response) {
    const { idOrSlug } = req.params as unknown as { idOrSlug: string };
    const person = /^\d+$/.test(idOrSlug)
      ? await service.getById(Number(idOrSlug))
      : await service.getBySlug(idOrSlug);
    res.status(HttpStatus.OK).json(apiSuccess(person));
  }

  async function create(req: Request, res: Response) {
    const actor = res.locals.auth?.principal ?? 'api';
    const person = await service.createFromAdmin(req.body, actor);
    res.status(HttpStatus.CREATED).json(apiSuccess(person));
  }

  async function update(req: Request, res: Response) {
    const { id } = req.params as unknown as { id: string };
    const actor = res.locals.auth?.principal ?? 'api';
    const person = await service.updateFromAdmin(Number(id), req.body, actor);
    res.status(HttpStatus.OK).json(apiSuccess(person));
  }

  async function remove(req: Request, res: Response) {
    const { id } = req.params as unknown as { id: string };
    const actor = res.locals.auth?.principal ?? 'api';
    await service.remove(Number(id), actor);
    res.status(HttpStatus.OK).json(apiSuccess({ deleted: true, id: Number(id) }));
  }

  async function completeEngagement(req: Request, res: Response) {
    const { id } = req.params as unknown as { id: string };
    const actor = res.locals.auth?.principal ?? 'api';
    const person = await service.completeEngagement(Number(id), req.body, actor);
    res.status(HttpStatus.OK).json(apiSuccess(person));
  }

  async function restore(req: Request, res: Response) {
    const { id } = req.params as unknown as { id: string };
    const actor = res.locals.auth?.principal ?? 'api';
    const person = await service.restoreToActive(Number(id), req.body, actor);
    res.status(HttpStatus.OK).json(apiSuccess(person));
  }

  async function newEngagement(req: Request, res: Response) {
    const { id } = req.params as unknown as { id: string };
    const actor = res.locals.auth?.principal ?? 'api';
    const person = await service.startNewEngagement(Number(id), req.body, actor);
    res.status(HttpStatus.OK).json(apiSuccess(person));
  }

  async function listEngagements(req: Request, res: Response) {
    const { id } = req.params as unknown as { id: string };
    const engagements = await service.listEngagements(Number(id));
    res.status(HttpStatus.OK).json(apiSuccess(engagements));
  }

  async function listAlumni(_req: Request, res: Response) {
    const result = await service.listAlumniGrouped();
    res.status(HttpStatus.OK).json(apiSuccess(result));
  }

  return {
    list,
    getById,
    getBySlug,
    getByIdOrSlug,
    create,
    update,
    remove,
    completeEngagement,
    restore,
    newEngagement,
    listEngagements,
    listAlumni,
  };
}