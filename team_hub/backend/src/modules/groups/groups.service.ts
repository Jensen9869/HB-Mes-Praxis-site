import { eq } from 'drizzle-orm';
import type { DbClient } from '../../database/client.js';
import { teams } from '../../database/schema/index.js';
import { AppError, ErrorCodes } from '../../shared/errors/index.js';
import { buildUniqueEntitySlug } from '../../shared/utils/slug.js';
import type { AuditLogger } from '../../shared/utils/audit.js';
import { createGroupsRepository, type GroupsRepository } from './groups.repository.js';
import { createPeopleRepository } from '../people/people.repository.js';
import { toPersonWire } from '../people/people.mapper.js';
import { toGroupWire } from './groups.mapper.js';
import type {
  CreateGroupInput,
  GroupQueryInput,
  UpdateGroupInput,
} from './groups.schemas.js';
import type { GroupDetailWire, GroupWire } from './groups.types.js';

export function createGroupsService(db: DbClient, audit: AuditLogger) {
  const repo: GroupsRepository = createGroupsRepository(db);
  const peopleRepo = createPeopleRepository(db);

  async function list(query: GroupQueryInput): Promise<GroupWire[]> {
    const includeInactive = query.is_active === 'false' ? true : undefined;
    let teamId = query.team_id;
    if (query.team && !teamId) {
      const teamRows = await db
        .select({ id: teams.id })
        .from(teams)
        .where(eq(teams.slug, query.team))
        .limit(1);
      const found = teamRows[0];
      if (!found) {
        return [];
      }
      teamId = found.id;
    }
    const [rows, memberCounts] = await Promise.all([
      repo.findAll({ teamId, includeInactive }),
      repo.countMembersByGroup(),
    ]);
    return rows.map((row) => toGroupWire(row, memberCounts.get(row.id) ?? 0));
  }

  async function getById(id: number): Promise<GroupDetailWire> {
    const [group, members] = await Promise.all([
      repo.findById(id),
      peopleRepo.findActiveByGroup(id),
    ]);
    if (!group) {
      throw new AppError('Group not found.', 404, ErrorCodes.NOT_FOUND);
    }
    return {
      ...toGroupWire(group, members.length),
      created_at: group.createdAt,
      updated_at: group.updatedAt,
      members: members.map(toPersonWire),
    };
  }

  async function getBySlug(slug: string): Promise<GroupDetailWire> {
    const group = await repo.findBySlug(slug);
    if (!group) {
      throw new AppError('Group not found.', 404, ErrorCodes.NOT_FOUND);
    }
    return getById(group.id);
  }

  async function getByIdOrSlug(idOrSlug: string): Promise<GroupDetailWire> {
    return /^\d+$/.test(idOrSlug)
      ? getById(Number(idOrSlug))
      : getBySlug(idOrSlug);
  }

  async function assertTeamExists(teamId: number) {
    const rows = await db
      .select({ id: teams.id })
      .from(teams)
      .where(eq(teams.id, teamId))
      .limit(1);
    if (!rows[0]) {
      throw new AppError('Referenced team does not exist.', 400, ErrorCodes.BAD_REQUEST);
    }
  }

  async function create(input: CreateGroupInput, actor: string): Promise<GroupWire> {
    await assertTeamExists(input.team_id);
    const existingSlugs = await repo.findSlugs();
    const slug = buildUniqueEntitySlug(input.name, existingSlugs);
    const row = await repo.create({
      teamId: input.team_id,
      name: input.name,
      slug,
      description: input.description ?? null,
      displayOrder: input.display_order,
      isActive: input.is_active,
    });
    if (!row) {
      throw new AppError('Failed to create group.', 500, ErrorCodes.INTERNAL_ERROR);
    }
    await audit.log({
      actorId: actor,
      action: 'group.created',
      entityType: 'group',
      entityId: row.id,
      metadata: { slug, name: input.name, teamId: input.team_id },
    });
    return toGroupWire(row, 0);
  }

  async function update(id: number, input: UpdateGroupInput, actor: string): Promise<GroupWire> {
    const existing = await repo.findById(id);
    if (!existing) {
      throw new AppError('Group not found.', 404, ErrorCodes.NOT_FOUND);
    }
    if (input.team_id) {
      await assertTeamExists(input.team_id);
    }

    const data: Record<string, unknown> = {};
    if (input.team_id !== undefined) data.teamId = input.team_id;
    if (input.name !== undefined) {
      data.name = input.name;
      data.slug = buildUniqueEntitySlug(input.name, await repo.findSlugs());
    }
    if (input.description !== undefined) data.description = input.description ?? null;
    if (input.display_order !== undefined) data.displayOrder = input.display_order;
    if (input.is_active !== undefined) data.isActive = input.is_active;

    const row = await repo.update(id, data);
    if (!row) {
      throw new AppError('Failed to update group.', 500, ErrorCodes.INTERNAL_ERROR);
    }
    await audit.log({
      actorId: actor,
      action: 'group.updated',
      entityType: 'group',
      entityId: id,
      metadata: input,
    });
    return toGroupWire(row, 0);
  }

  async function remove(id: number, actor: string): Promise<void> {
    const existing = await repo.findById(id);
    if (!existing) {
      throw new AppError('Group not found.', 404, ErrorCodes.NOT_FOUND);
    }
    await repo.remove(id);
    await audit.log({
      actorId: actor,
      action: 'group.deleted',
      entityType: 'group',
      entityId: id,
    });
  }

  return { list, getById, getBySlug, getByIdOrSlug, create, update, remove };
}

export type GroupsService = ReturnType<typeof createGroupsService>;