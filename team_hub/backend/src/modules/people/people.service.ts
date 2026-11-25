import { eq } from 'drizzle-orm';
import type { DbClient } from '../../database/client.js';
import { categories, engagements, groups, teams } from '../../database/schema/index.js';
import { AppError, ErrorCodes } from '../../shared/errors/index.js';
import { getPagination } from '../../shared/utils/pagination.js';
import { buildUniqueSlug } from '../../shared/utils/slug.js';
import type { AuditLogger } from '../../shared/utils/audit.js';
import { toPersonWire } from './people.mapper.js';
import {
  createPeopleRepository,
  type PeopleRepository,
} from './people.repository.js';
import { createEngagementsRepository } from './engagements.repository.js';
import type {
  CompleteEngagementPayload,
  CreatePersonInput,
  CreatePersonPayload,
  PeopleQueryInput,
  RestorePersonPayload,
  UpdatePersonInput,
  UpdatePersonPayload,
} from './people.schemas.js';
import type { PeopleListResult, PeopleQuery, PersonWire } from './people.types.js';

/**
 * Optional outbound event hook (spec section 15). When supplied, successful
 * person mutations emit TeamHub events for the CRM/automation dispatcher.
 */
export type PersonEventEmitter = (
  eventType:
    | 'person.created'
    | 'person.updated'
    | 'person.status_changed'
    | 'person.alumni_transitioned'
    | 'person.deleted'
    | 'person.restored'
    | 'person.engagement_started',
  person: PersonWire,
) => void;

export function createPeopleService(
  db: DbClient,
  audit: AuditLogger,
  emitPersonEvent?: PersonEventEmitter,
) {
  const repo: PeopleRepository = createPeopleRepository(db);
  const engagementsRepo = createEngagementsRepository(db);

  function resolveQuery(query: PeopleQueryInput): PeopleQuery {
    const pagination = getPagination(query);
    return {
      team: query.team ?? query.team_slug ?? undefined,
      teamId: query.team_id ?? undefined,
      group: query.group ?? undefined,
      groupId: query.group_id ?? undefined,
      status: query.status,
      category: query.category,
      search: query.search,
      q: query.q,
      isActive:
        query.is_active === 'true'
          ? true
          : query.is_active === 'false'
            ? false
            : undefined,
      includeInactive: query.is_active === 'false' ? true : undefined,
      ...pagination,
    };
  }

  async function resolveCategoryId(
    categorySlug: string | null | undefined,
  ): Promise<number | null> {
    if (!categorySlug) {
      return null;
    }
    const rows = await db
      .select({ id: categories.id })
      .from(categories)
      .where(eq(categories.slug, categorySlug))
      .limit(1);
    return rows[0]?.id ?? null;
  }

  async function list(query: PeopleQueryInput): Promise<PeopleListResult> {
    const resolved = resolveQuery(query);
    const [rows, total] = await Promise.all([
      repo.findMany(resolved),
      repo.countMatching(resolved),
    ]);
    return {
      data: rows.map(toPersonWire),
      total,
      page: resolved.page,
      pageSize: resolved.limit,
    };
  }

  async function getById(id: number): Promise<PersonWire> {
    const row = await repo.findById(id);
    if (!row) {
      throw new AppError('Person not found.', 404, ErrorCodes.NOT_FOUND);
    }
    return toPersonWire(row);
  }

  async function getBySlug(slug: string): Promise<PersonWire> {
    const row = await repo.findBySlug(slug);
    if (!row) {
      throw new AppError('Person not found.', 404, ErrorCodes.NOT_FOUND);
    }
    return toPersonWire(row);
  }

  async function assertRefsExist(input: {
    teamId?: number | null;
    groupId?: number | null;
    categoryId?: number | null;
  }) {
    if (input.teamId) {
      const rows = await db
        .select({ id: teams.id })
        .from(teams)
        .where(eq(teams.id, input.teamId))
        .limit(1);
      if (!rows[0]) {
        throw new AppError(
          'Referenced team does not exist.',
          400,
          ErrorCodes.BAD_REQUEST,
        );
      }
    }
    if (input.groupId) {
      const rows = await db
        .select({ id: groups.id })
        .from(groups)
        .where(eq(groups.id, input.groupId))
        .limit(1);
      if (!rows[0]) {
        throw new AppError(
          'Referenced group does not exist.',
          400,
          ErrorCodes.BAD_REQUEST,
        );
      }
    }
    if (input.categoryId) {
      const rows = await db
        .select({ id: categories.id })
        .from(categories)
        .where(eq(categories.id, input.categoryId))
        .limit(1);
      if (!rows[0]) {
        throw new AppError(
          'Referenced category does not exist.',
          400,
          ErrorCodes.BAD_REQUEST,
        );
      }
    }
  }

  async function create(input: CreatePersonInput, actor: string): Promise<PersonWire> {
    await assertRefsExist(input);
    const existingSlugs = await repo.findSlugs();
    const slug = buildUniqueSlug(input.firstName, input.lastName, existingSlugs);
    const row = await repo.create({ ...input, slug });
    if (!row) {
      throw new AppError('Failed to create person.', 500, ErrorCodes.INTERNAL_ERROR);
    }
    await audit.log({
      actorId: actor,
      action: 'person.created',
      entityType: 'person',
      entityId: row.id,
      metadata: { slug, firstName: input.firstName, lastName: input.lastName },
    });
    emitPersonEvent?.('person.created', toPersonWire(row));
    return toPersonWire(row);
  }

  async function update(
    id: number,
    input: UpdatePersonInput,
    actor: string,
  ): Promise<PersonWire> {
    const existing = await repo.findById(id);
    if (!existing) {
      throw new AppError('Person not found.', 404, ErrorCodes.NOT_FOUND);
    }
    await assertRefsExist(input);

    const data = { ...input } as UpdatePersonInput & { slug?: string };
    if (input.firstName || input.lastName) {
      const existingSlugs = await repo.findSlugs();
      const firstName = input.firstName ?? existing.firstName;
      const lastName = input.lastName ?? existing.lastName;
      data.slug = buildUniqueSlug(firstName, lastName, existingSlugs);
    }

    const row = await repo.update(id, data);
    if (!row) {
      throw new AppError('Failed to update person.', 500, ErrorCodes.INTERNAL_ERROR);
    }
    await audit.log({
      actorId: actor,
      action: 'person.updated',
      entityType: 'person',
      entityId: id,
      metadata: input,
    });
    const wire = toPersonWire(row);
    emitPersonEvent?.('person.updated', wire);
    return wire;
  }

  function toLifecycleDate(value?: string | null): string | null {
    return value ? `${value}T00:00:00.000Z` : null;
  }

  async function createFromAdmin(
    payload: CreatePersonPayload,
    actor: string,
  ): Promise<PersonWire> {
    const categoryId = await resolveCategoryId(payload.category);
    return create(
      {
        firstName: payload.first_name,
        lastName: payload.last_name,
        teamId: payload.team_id ?? null,
        groupId: payload.group_id ?? null,
        categoryId,
        role: payload.role ?? null,
        bio: payload.bio ?? null,
        photoUrl: payload.photo_url ?? null,
        linkedinUrl: payload.linkedin_url ?? null,
        isLead: payload.is_lead,
        isActive: payload.is_active,
        displayOrder: payload.display_order,
        startDate: toLifecycleDate(payload.start_date ?? null),
        expectedEndDate: toLifecycleDate(payload.expected_end_date ?? null),
      },
      actor,
    );
  }

  async function updateFromAdmin(
    id: number,
    payload: UpdatePersonPayload,
    actor: string,
  ): Promise<PersonWire> {
    const data: UpdatePersonInput = {};
    if (payload.first_name !== undefined) data.firstName = payload.first_name;
    if (payload.last_name !== undefined) data.lastName = payload.last_name;
    if (payload.team_id !== undefined) data.teamId = payload.team_id;
    if (payload.group_id !== undefined) data.groupId = payload.group_id;
    if (payload.category !== undefined) {
      data.categoryId = await resolveCategoryId(payload.category);
    }
    if (payload.role !== undefined) data.role = payload.role ?? null;
    if (payload.bio !== undefined) data.bio = payload.bio ?? null;
    if (payload.photo_url !== undefined) data.photoUrl = payload.photo_url ?? null;
    if (payload.linkedin_url !== undefined) {
      data.linkedinUrl = payload.linkedin_url ?? null;
    }
    if (payload.is_lead !== undefined) data.isLead = payload.is_lead;
    if (payload.is_active !== undefined) data.isActive = payload.is_active;
    if (payload.display_order !== undefined) data.displayOrder = payload.display_order;
    if (payload.start_date !== undefined) data.startDate = toLifecycleDate(payload.start_date);
    if (payload.expected_end_date !== undefined) data.expectedEndDate = toLifecycleDate(payload.expected_end_date);
    return update(id, data, actor);
  }

  async function remove(id: number, actor: string): Promise<void> {
    const existing = await repo.findById(id);
    if (!existing) {
      throw new AppError('Person not found.', 404, ErrorCodes.NOT_FOUND);
    }
    await repo.remove(id);
    await audit.log({
      actorId: actor,
      action: 'person.deleted',
      entityType: 'person',
      entityId: id,
    });
    emitPersonEvent?.('person.deleted', toPersonWire(existing));
  }

  async function upsertByExternalId(
    externalId: string,
    input: CreatePersonInput,
    actor: string,
    sourceSystem?: string | null,
  ): Promise<PersonWire> {
    const existing = await repo.findByExternalIdentity(sourceSystem, externalId);
    if (existing) {
      return update(existing.id, input, actor);
    }
    await assertRefsExist(input);
    const existingSlugs = await repo.findSlugs();
    const slug = buildUniqueSlug(input.firstName, input.lastName, existingSlugs);
    const row = await repo.create({ ...input, slug, externalId });
    if (!row) {
      throw new AppError('Failed to create person.', 500, ErrorCodes.INTERNAL_ERROR);
    }
    await audit.log({
      actorId: actor,
      action: 'person.created',
      entityType: 'person',
      entityId: row.id,
      metadata: { slug, externalId, source: 'webhook' },
    });
    return toPersonWire(row);
  }

  /**
   * Engagement completion and the automatic Alumni transition (spec
   * sections 6-8). Runs entirely in the backend and is idempotent:
   * repeating a transition never duplicates records or rewrites history.
   *
   * - continues_with_bm=true keeps the person in their active role/category
   *   and only records the completion date (the continuation exception).
   * - otherwise the person becomes Alumni: their current team/group move to
   *   former_team/former_group (history preserved), the active assignment is
   *   cleared so they leave team/group views, and alumni_since/completion_date
   *   are recorded. isActive stays true so public category filtering
   *   (GET /people?category=alumni) keeps working unchanged.
   */
  async function completeEngagement(
    id: number,
    payload: CompleteEngagementPayload,
    actor: string,
  ): Promise<PersonWire> {
    const existing = await repo.findById(id);
    if (!existing) {
      throw new AppError('Person not found.', 404, ErrorCodes.NOT_FOUND);
    }

    const completionDate = payload.completion_date
      ? `${payload.completion_date}T00:00:00.000Z`
      : new Date().toISOString();

    if (payload.continues_with_bm) {
      // Continuation exception: record completion, stay active. Idempotent
      // when the same completion date is already recorded.
      if (
        existing.completionDate &&
        existing.completionDate === completionDate
      ) {
        return toPersonWire(existing);
      }
      const row = await repo.update(id, { completionDate });
      // Preserve continuation as engagement history (current engagement stays active)
      try {
        await engagementsRepo.create({
          personId: id,
          teamId: existing.teamId,
          groupId: existing.groupId,
          categoryId: existing.categoryId,
          startDate: existing.startDate,
          expectedEndDate: existing.expectedEndDate,
          completionDate,
          alumniSince: null,
          formerTeamId: existing.formerTeamId,
          formerGroupId: existing.formerGroupId,
          lifecycleState: 'active',
          lifecycleReason: 'continued_with_bm',
        });
      } catch (e) {
        // History must never block the main transition
      }
      await audit.log({
        actorId: actor,
        action: 'person.engagement_completed',
        entityType: 'person',
        entityId: id,
        metadata: { continuesWithBm: true, completionDate },
      });
      return toPersonWire(row!);
    }

    // Already Alumni -> no-op (no duplicate transitions, no timestamp churn).
    if (existing.categorySlug === 'alumni' && existing.alumniSince) {
      return toPersonWire(existing);
    }

    const alumniCategoryId = await resolveCategoryId('alumni');
    if (!alumniCategoryId) {
      throw new AppError(
        'Alumni category is not configured.',
        500,
        ErrorCodes.INTERNAL_ERROR,
      );
    }

    const row = await repo.update(id, {
      categoryId: alumniCategoryId,
      formerTeamId: existing.teamId,
      formerGroupId: existing.groupId,
      teamId: null,
      groupId: null,
      completionDate,
      alumniSince: completionDate,
    });
    // Preserve completed engagement as history for future restores / new engagements
    try {
      await engagementsRepo.create({
        personId: id,
        teamId: existing.teamId,
        groupId: existing.groupId,
        categoryId: existing.categoryId,
        startDate: existing.startDate,
        expectedEndDate: existing.expectedEndDate,
        completionDate,
        alumniSince: completionDate,
        formerTeamId: existing.teamId,
        formerGroupId: existing.groupId,
        lifecycleState: 'alumni',
        lifecycleReason: 'engagement_completed',
      });
    } catch (e) {
      // History must never block the main transition
    }
    await audit.log({
      actorId: actor,
      action: 'person.transitioned_to_alumni',
      entityType: 'person',
      entityId: id,
      metadata: {
        formerTeamId: existing.teamId,
        formerGroupId: existing.groupId,
        completionDate,
      },
    });
    const alumniWire = toPersonWire(row!);
    // Dedicated event so CRM/automation consumers can react to the Alumni
    // transition specifically; payload.category === 'alumni' plus former
    // team/group history carry everything they need.
    emitPersonEvent?.('person.alumni_transitioned', alumniWire);
    return alumniWire;
  }

  /**
   * Explicit Restore to Active (Phase 2): Alumni → Active.
   * Requires valid team, optional group scoped to team, and an active
   * category. Preserves the previous alumni engagement as history,
   * clears stale lifecycle fields so the new active engagement is
   * evaluatable by cron, and keeps former_team history via engagements.
   */
  async function restoreToActive(
    id: number,
    payload: RestorePersonPayload,
    actor: string,
  ): Promise<PersonWire> {
    const existing = await repo.findById(id);
    if (!existing) {
      throw new AppError('Person not found.', 404, ErrorCodes.NOT_FOUND);
    }
    if (existing.categorySlug !== 'alumni') {
      throw new AppError('Person is not Alumni — cannot restore.', 400, ErrorCodes.BAD_REQUEST);
    }
    // Validate category is active (not alumni)
    if (!payload.category || payload.category.trim().toLowerCase() === 'alumni') {
      throw new AppError('Restore requires an active category (e.g. associates).', 400, ErrorCodes.BAD_REQUEST);
    }
    const categoryId = await resolveCategoryId(payload.category);
    if (!categoryId) {
      throw new AppError('Referenced category does not exist.', 400, ErrorCodes.BAD_REQUEST);
    }
    // Validate team
    const teamRows = await db.select({ id: teams.id }).from(teams).where(eq(teams.id, payload.team_id)).limit(1);
    if (!teamRows[0]) {
      throw new AppError('Referenced team does not exist.', 400, ErrorCodes.BAD_REQUEST);
    }
    if (payload.group_id) {
      const groupRows = await db
        .select({ id: groups.id, teamId: groups.teamId })
        .from(groups)
        .where(eq(groups.id, payload.group_id))
        .limit(1);
      if (!groupRows[0]) {
        throw new AppError('Referenced group does not exist.', 400, ErrorCodes.BAD_REQUEST);
      }
      if (groupRows[0].teamId !== payload.team_id) {
        throw new AppError('Group does not belong to the selected team.', 400, ErrorCodes.BAD_REQUEST);
      }
    }
    // Preserve current alumni engagement as history before overwriting
    try {
      await engagementsRepo.create({
        personId: id,
        teamId: existing.teamId,
        groupId: existing.groupId,
        categoryId: existing.categoryId,
        startDate: existing.startDate,
        expectedEndDate: existing.expectedEndDate,
        completionDate: existing.completionDate,
        alumniSince: existing.alumniSince,
        formerTeamId: existing.formerTeamId,
        formerGroupId: existing.formerGroupId,
        lifecycleState: 'alumni',
        lifecycleReason: 'engagement_completed',
      });
    } catch (e) {
      // history must not block restore
    }
    const startDate = payload.start_date ? `${payload.start_date}T00:00:00.000Z` : null;
    const expectedEndDate = payload.expected_end_date ? `${payload.expected_end_date}T00:00:00.000Z` : null;
    const row = await repo.update(id, {
      teamId: payload.team_id,
      groupId: payload.group_id ?? null,
      categoryId,
      startDate,
      expectedEndDate,
      completionDate: null,
      alumniSince: null,
      formerTeamId: null,
      formerGroupId: null,
      isActive: true,
    });
    // Record restored active engagement as new history entry (current engagement)
    try {
      await engagementsRepo.create({
        personId: id,
        teamId: payload.team_id,
        groupId: payload.group_id ?? null,
        categoryId,
        startDate,
        expectedEndDate,
        completionDate: null,
        alumniSince: null,
        formerTeamId: null,
        formerGroupId: null,
        lifecycleState: 'active',
        lifecycleReason: 'admin_restored',
      });
    } catch (e) {}
    await audit.log({
      actorId: actor,
      action: 'person.restored_to_active',
      entityType: 'person',
      entityId: id,
      metadata: {
        teamId: payload.team_id,
        groupId: payload.group_id ?? null,
        categoryId,
        startDate,
        expectedEndDate,
      },
    });
    const wire = toPersonWire(row!);
    emitPersonEvent?.('person.restored', wire);
    return wire;
  }

  async function startNewEngagement(
    id: number,
    payload: RestorePersonPayload,
    actor: string,
  ): Promise<PersonWire> {
    // Alias for restore with explicit new-engagement semantics;
    // same validation and history preservation but reason differs for audit/webhook.
    const wire = await restoreToActive(id, payload, actor);
    // Emit additional engagement_started event for CRM consumers
    emitPersonEvent?.('person.engagement_started', wire);
    return wire;
  }

  async function listEngagements(personId: number) {
    const existing = await repo.findById(personId);
    if (!existing) {
      throw new AppError('Person not found.', 404, ErrorCodes.NOT_FOUND);
    }
    const rows = await engagementsRepo.listByPersonId(personId);
    return rows.map((r) => ({
      id: r.id,
      person_id: r.personId,
      team_id: r.teamId,
      group_id: r.groupId,
      category_id: r.categoryId,
      start_date: r.startDate ? r.startDate.slice(0, 10) : null,
      expected_end_date: r.expectedEndDate ? r.expectedEndDate.slice(0, 10) : null,
      completion_date: r.completionDate ? r.completionDate.slice(0, 10) : null,
      alumni_since: r.alumniSince ? r.alumniSince.slice(0, 10) : null,
      former_team_id: r.formerTeamId,
      former_group_id: r.formerGroupId,
      lifecycle_state: r.lifecycleState,
      lifecycle_reason: r.lifecycleReason,
      created_at: r.createdAt,
    }));
  }

  /**
   * Alumni directory grouped by former team (spec sections 8 and 10):
   * "BM Alumni -> Web Development Alumni". Alumni without a recorded
   * former team land in `unassigned` so they remain publicly visible.
   */
  async function listAlumniGrouped(): Promise<{
    teams: Array<{ team_slug: string | null; team_name: string | null; members: PersonWire[] }>;
    unassigned: PersonWire[];
    total: number;
  }> {
    const rows = await repo.findAlumni();
    const wires = rows.map(toPersonWire);
    const groups = new Map<string, { team_slug: string | null; team_name: string | null; members: PersonWire[] }>();
    const unassigned: PersonWire[] = [];

    for (const wire of wires) {
      if (wire.former_team_slug) {
        let group = groups.get(wire.former_team_slug);
        if (!group) {
          group = {
            team_slug: wire.former_team_slug,
            team_name: wire.former_team_name,
            members: [],
          };
          groups.set(wire.former_team_slug, group);
        }
        group.members.push(wire);
      } else {
        unassigned.push(wire);
      }
    }

    return {
      teams: [...groups.values()],
      unassigned,
      total: wires.length,
    };
  }

  return {
    list,
    getById,
    getBySlug,
    create,
    update,
    createFromAdmin,
    updateFromAdmin,
    remove,
    upsertByExternalId,
    completeEngagement,
    restoreToActive,
    startNewEngagement,
    listEngagements,
    listAlumniGrouped,
  };
}

export type PeopleService = ReturnType<typeof createPeopleService>;