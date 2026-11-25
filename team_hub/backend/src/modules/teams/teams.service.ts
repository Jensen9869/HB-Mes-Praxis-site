import type { DbClient } from '../../database/client.js';
import { AppError, ErrorCodes } from '../../shared/errors/index.js';
import { buildUniqueEntitySlug } from '../../shared/utils/slug.js';
import type { AuditLogger } from '../../shared/utils/audit.js';
import { createTeamsRepository, type TeamsRepository } from './teams.repository.js';
import { createPeopleRepository } from '../people/people.repository.js';
import { toPersonWire } from '../people/people.mapper.js';
import { toTeamWire } from './teams.mapper.js';
import type { CreateTeamInput, UpdateTeamInput } from './teams.schemas.js';
import type { TeamDetailWire, TeamGroupWire, TeamWire } from './teams.types.js';

export function createTeamsService(db: DbClient, audit: AuditLogger) {
  const repo: TeamsRepository = createTeamsRepository(db);
  const peopleRepo = createPeopleRepository(db);

  async function list(): Promise<TeamWire[]> {
    const rows = await repo.findAll();
    const leadIds = rows
      .map((team) => team.projectLeadId)
      .filter((id): id is number => id !== null);
    const [memberCounts, groupCounts, projectLeads] = await Promise.all([
      repo.countMembersByTeam(),
      repo.countGroupsByTeam(),
      repo.findProjectLeads(leadIds),
    ]);
    return rows.map((team) =>
      toTeamWire(team, {
        memberCount: memberCounts.get(team.id) ?? 0,
        groupCount: groupCounts.get(team.id) ?? 0,
        projectLeadName: team.projectLeadId
          ? (projectLeads.get(team.projectLeadId) ?? null)
          : null,
      }),
    );
  }

  async function getBySlug(slug: string): Promise<TeamDetailWire> {
    const team = await repo.findBySlug(slug);
    if (!team) {
      throw new AppError('Team not found.', 404, ErrorCodes.NOT_FOUND);
    }

    const [teamGroups, members, memberCounts] = await Promise.all([
      repo.findGroupsForTeam(team.id),
      peopleRepo.findActiveByTeam(team.id),
      repo.countMembersByGroup(),
    ]);

    const membersWire = members.map(toPersonWire);
    const projectLead =
      (team.projectLeadId
        ? membersWire.find((member) => member.id === team.projectLeadId)
        : null) ??
      membersWire.find((member) => member.is_lead) ??
      null;

    const groups: TeamGroupWire[] = teamGroups.map((group) => ({
      id: group.id,
      team_id: team.id,
      name: group.name,
      slug: group.slug,
      description: group.description,
      display_order: group.displayOrder,
      is_active: group.isActive,
      member_count: memberCounts.get(group.id) ?? 0,
      members: membersWire.filter((member) => member.group_id === group.id),
    }));

    return {
      ...toTeamWire(team, {
        memberCount: membersWire.length,
        groupCount: teamGroups.length,
        projectLeadName: projectLead
          ? `${projectLead.first_name} ${projectLead.last_name}`.trim()
          : null,
      }),
      created_at: team.createdAt,
      updated_at: team.updatedAt,
      groups,
      members: membersWire,
      project_lead: projectLead,
    };
  }

  async function create(input: CreateTeamInput, actor: string): Promise<TeamWire> {
    const existingSlugs = await repo.findSlugs();
    const slug = buildUniqueEntitySlug(input.name, existingSlugs);
    const row = await repo.create({
      name: input.name,
      slug,
      description: input.description ?? null,
      photo: input.photo_url ?? null,
      projectLeadId: input.project_lead_id ?? null,
      capabilities: input.capabilities ? JSON.stringify(input.capabilities) : null,
      displayOrder: input.display_order,
      isActive: input.is_active,
    });
    if (!row) {
      throw new AppError('Failed to create team.', 500, ErrorCodes.INTERNAL_ERROR);
    }
    await audit.log({
      actorId: actor,
      action: 'team.created',
      entityType: 'team',
      entityId: row.id,
      metadata: { slug, name: input.name },
    });
    const projectLeadName = row.projectLeadId
      ? (await repo.findProjectLeads([row.projectLeadId])).get(row.projectLeadId) ?? null
      : null;
    return toTeamWire(row, {
      memberCount: 0,
      groupCount: 0,
      projectLeadName,
    });
  }

  async function update(id: number, input: UpdateTeamInput, actor: string): Promise<TeamWire> {
    const existing = await repo.findById(id);
    if (!existing) {
      throw new AppError('Team not found.', 404, ErrorCodes.NOT_FOUND);
    }

    const data: Record<string, unknown> = {};
    if (input.name !== undefined) {
      data.name = input.name;
      data.slug = buildUniqueEntitySlug(input.name, await repo.findSlugs());
    }
    if (input.description !== undefined) data.description = input.description ?? null;
    if (input.photo_url !== undefined) data.photo = input.photo_url ?? null;
    if (input.project_lead_id !== undefined) data.projectLeadId = input.project_lead_id;
    if (input.capabilities !== undefined) data.capabilities = input.capabilities ?? [];
    if (input.display_order !== undefined) data.displayOrder = input.display_order;
    if (input.is_active !== undefined) data.isActive = input.is_active;

    const row = await repo.update(id, data);
    if (!row) {
      throw new AppError('Failed to update team.', 500, ErrorCodes.INTERNAL_ERROR);
    }
    await audit.log({
      actorId: actor,
      action: 'team.updated',
      entityType: 'team',
      entityId: id,
      metadata: input,
    });

    const leadIds = [row.projectLeadId].filter((id): id is number => id !== null);
    const projectLeads = await repo.findProjectLeads(leadIds);
    return toTeamWire(row, {
      memberCount: 0,
      groupCount: 0,
      projectLeadName: row.projectLeadId
        ? (projectLeads.get(row.projectLeadId) ?? null)
        : null,
    });
  }

  async function remove(id: number, actor: string): Promise<void> {
    const existing = await repo.findById(id);
    if (!existing) {
      throw new AppError('Team not found.', 404, ErrorCodes.NOT_FOUND);
    }
    await repo.remove(id);
    await audit.log({
      actorId: actor,
      action: 'team.deleted',
      entityType: 'team',
      entityId: id,
    });
  }

  return { list, getBySlug, create, update, remove };
}

export type TeamsService = ReturnType<typeof createTeamsService>;