import {
  and,
  asc,
  count,
  desc,
  eq,
  getTableColumns,
  isNotNull,
  isNull,
  like,
  lte,
  ne,
  or,
  type SQL,
} from 'drizzle-orm';
import { alias } from 'drizzle-orm/sqlite-core';
import type { DbClient } from '../../database/client.js';
import { categories, groups, people, teams } from '../../database/schema/index.js';
import type { NewPerson } from '../../database/schema/people.schema.js';
import type { PeopleQuery } from './people.types.js';

const formerTeams = alias(teams, 'former_teams');
const formerGroups = alias(groups, 'former_groups');

export interface PersonRow {
  id: number;
  firstName: string;
  lastName: string;
  slug: string;
  externalId: string | null;
  sourceSystem: string | null;
  teamId: number | null;
  groupId: number | null;
  categoryId: number | null;
  role: string | null;
  bio: string | null;
  photoUrl: string | null;
  linkedinUrl: string | null;
  startDate: string | null;
  expectedEndDate: string | null;
  completionDate: string | null;
  alumniSince: string | null;
  formerTeamId: number | null;
  formerGroupId: number | null;
  lastSyncedAt: string | null;
  isLead: boolean;
  isActive: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
  teamName: string | null;
  teamSlug: string | null;
  groupName: string | null;
  groupSlug: string | null;
  categoryName: string | null;
  categorySlug: string | null;
  formerTeamName: string | null;
  formerTeamSlug: string | null;
  formerGroupName: string | null;
  formerGroupSlug: string | null;
}

function personColumns() {
  return {
    ...getTableColumns(people),
    teamName: teams.name,
    teamSlug: teams.slug,
    groupName: groups.name,
    groupSlug: groups.slug,
    categoryName: categories.name,
    categorySlug: categories.slug,
    formerTeamName: formerTeams.name,
    formerTeamSlug: formerTeams.slug,
    formerGroupName: formerGroups.name,
    formerGroupSlug: formerGroups.slug,
  };
}

function personBaseQuery(db: DbClient) {
  return db
    .select(personColumns())
    .from(people)
    .leftJoin(teams, eq(people.teamId, teams.id))
    .leftJoin(groups, eq(people.groupId, groups.id))
    .leftJoin(categories, eq(people.categoryId, categories.id))
    .leftJoin(formerTeams, eq(people.formerTeamId, formerTeams.id))
    .leftJoin(formerGroups, eq(people.formerGroupId, formerGroups.id));
}

function buildWhereConditions(query: PeopleQuery): SQL[] {
  const conditions: SQL[] = [];
  if (!query.includeInactive) {
    conditions.push(eq(people.isActive, true));
  }
  if (query.teamId) {
    conditions.push(eq(people.teamId, query.teamId));
  } else if (query.team) {
    conditions.push(eq(teams.slug, query.team));
  }
  if (query.groupId) {
    conditions.push(eq(people.groupId, query.groupId));
  } else if (query.group) {
    conditions.push(eq(groups.slug, query.group));
  }
  const categorySlug = query.status ?? query.category;
  if (categorySlug) {
    conditions.push(eq(categories.slug, categorySlug));
  }
  const search = query.search ?? query.q;
  if (search) {
    const q = `%${search}%`;
    const expression = or(
      like(people.firstName, q),
      like(people.lastName, q),
      like(people.role, q),
      like(people.bio, q),
      like(teams.name, q),
      like(groups.name, q),
      like(categories.name, q),
    );
    if (expression) {
      conditions.push(expression);
    }
  }
  return conditions;
}

const personOrderBy = [
  desc(people.isLead),
  asc(people.displayOrder),
  asc(people.firstName),
  asc(people.lastName),
];

export function createPeopleRepository(db: DbClient) {
  async function findMany(query: PeopleQuery) {
    const conditions = buildWhereConditions(query);
    return personBaseQuery(db)
      .where(and(...conditions))
      .orderBy(...personOrderBy)
      .limit(query.limit)
      .offset(query.offset);
  }

  async function countMatching(query: PeopleQuery) {
    const conditions = buildWhereConditions(query);
    const rows = await db
      .select({ total: count() })
      .from(people)
      .leftJoin(teams, eq(people.teamId, teams.id))
      .leftJoin(groups, eq(people.groupId, groups.id))
      .leftJoin(categories, eq(people.categoryId, categories.id))
      .where(and(...conditions));
    return rows[0]?.total ?? 0;
  }

  async function findById(id: number) {
    const rows = await personBaseQuery(db)
      .where(eq(people.id, id))
      .limit(1);
    return rows[0] ?? null;
  }

  async function findBySlug(slug: string) {
    const rows = await personBaseQuery(db)
      .where(eq(people.slug, slug))
      .limit(1);
    return rows[0] ?? null;
  }

  async function findByExternalId(externalId: string) {
    const rows = await db
      .select()
      .from(people)
      .where(eq(people.externalId, externalId))
      .limit(1);
    return rows[0] ?? null;
  }

  /**
   * Scoped external identity lookup (spec section 5): when the source
   * system is known the pair (source_system, external_id) is matched
   * exactly, matching the composite unique constraint.
   */
  async function findByExternalIdentity(
    sourceSystem: string | null | undefined,
    externalId: string,
  ) {
    const rows = await db
      .select()
      .from(people)
      .where(
        sourceSystem
          ? and(
              eq(people.externalId, externalId),
              eq(people.sourceSystem, sourceSystem),
            )
          : eq(people.externalId, externalId),
      )
      .limit(1);
    return rows[0] ?? null;
  }

  async function findSlugs(): Promise<string[]> {
    const rows = await db.select({ slug: people.slug }).from(people);
    return rows.map((row) => row.slug);
  }

  async function create(data: NewPerson) {
    const rows = await db.insert(people).values(data).returning();
    const id = rows[0]?.id;
    if (!id) {
      return null;
    }
    return findById(id);
  }

  async function update(id: number, data: Partial<NewPerson>) {
    await db
      .update(people)
      .set(data)
      .where(eq(people.id, id));
    return findById(id);
  }

  async function remove(id: number) {
    await db.delete(people).where(eq(people.id, id));
  }

  async function findActiveByTeam(teamId: number) {
    return personBaseQuery(db)
      .where(and(eq(people.teamId, teamId), eq(people.isActive, true)))
      .orderBy(...personOrderBy);
  }

  async function findActiveByGroup(groupId: number) {
    return personBaseQuery(db)
      .where(and(eq(people.groupId, groupId), eq(people.isActive, true)))
      .orderBy(...personOrderBy);
  }

  /**
   * Eligible for the automatic Alumni transition (spec section 28): the
   * engagement's expected end date has passed, no completion has been
   * recorded (a recorded completion date is continuation evidence from the
   * explicit continues_with_bm path or an admin), and the person is still
   * active and not already Alumni.
   */
  async function findAlumniTransitionCandidates(now: string) {
    return personBaseQuery(db)
      .where(
        and(
          eq(people.isActive, true),
          isNotNull(people.expectedEndDate),
          lte(people.expectedEndDate, now),
          isNull(people.completionDate),
          or(isNull(categories.slug), ne(categories.slug, 'alumni')),
        ),
      )
      .orderBy(...personOrderBy);
  }

  /**
   * All active Alumni for the public directory view, ordered so that
   * former-team grouping renders deterministically (unassigned last).
   */
  async function findAlumni() {
    return personBaseQuery(db)
      .where(and(eq(categories.slug, 'alumni'), eq(people.isActive, true)))
      .orderBy(
        desc(formerTeams.name),
        ...personOrderBy,
      );
  }

  return {
    findMany,
    countMatching,
    findById,
    findBySlug,
    findByExternalId,
    findByExternalIdentity,
    findSlugs,
    create,
    update,
    remove,
    findActiveByTeam,
    findActiveByGroup,
    findAlumniTransitionCandidates,
    findAlumni,
  };
}

export type PeopleRepository = ReturnType<typeof createPeopleRepository>;