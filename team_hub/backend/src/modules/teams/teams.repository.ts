import { and, asc, count, eq, inArray } from 'drizzle-orm';
import type { DbClient } from '../../database/client.js';
import { groups, people, teams } from '../../database/schema/index.js';
import type { NewTeam } from '../../database/schema/teams.schema.js';

export function createTeamsRepository(db: DbClient) {
  async function findAll(includeInactive = false) {
    return db
      .select()
      .from(teams)
      .where(includeInactive ? undefined : eq(teams.isActive, true))
      .orderBy(asc(teams.displayOrder), asc(teams.name));
  }

  async function findById(id: number) {
    const rows = await db.select().from(teams).where(eq(teams.id, id)).limit(1);
    return rows[0] ?? null;
  }

  async function findBySlug(slug: string) {
    const rows = await db.select().from(teams).where(eq(teams.slug, slug)).limit(1);
    return rows[0] ?? null;
  }

  async function findSlugs(): Promise<string[]> {
    const rows = await db.select({ slug: teams.slug }).from(teams);
    return rows.map((row) => row.slug);
  }

  async function create(data: NewTeam) {
    const rows = await db.insert(teams).values(data).returning();
    const id = rows[0]?.id;
    if (!id) {
      return null;
    }
    return findById(id);
  }

  async function update(id: number, data: Partial<NewTeam>) {
    await db.update(teams).set(data).where(eq(teams.id, id));
    return findById(id);
  }

  async function remove(id: number) {
    await db.delete(teams).where(eq(teams.id, id));
  }

  async function countMembersByTeam(): Promise<Map<number, number>> {
    const rows = await db
      .select({ teamId: people.teamId, count: count() })
      .from(people)
      .where(eq(people.isActive, true))
      .groupBy(people.teamId);

    return new Map(
      rows
        .filter((row) => row.teamId !== null)
        .map((row) => [row.teamId as number, row.count]),
    );
  }

  async function countGroupsByTeam(): Promise<Map<number, number>> {
    const rows = await db
      .select({ teamId: groups.teamId, count: count() })
      .from(groups)
      .where(eq(groups.isActive, true))
      .groupBy(groups.teamId);
    return new Map(rows.map((row) => [row.teamId, row.count]));
  }

  async function countMembersByGroup(): Promise<Map<number, number>> {
    const rows = await db
      .select({ groupId: people.groupId, count: count() })
      .from(people)
      .where(eq(people.isActive, true))
      .groupBy(people.groupId);
    return new Map(
      rows
        .filter((row) => row.groupId !== null)
        .map((row) => [row.groupId as number, row.count]),
    );
  }

  async function findProjectLeads(ids: number[]): Promise<Map<number, string>> {
    if (ids.length === 0) {
      return new Map();
    }
    const rows = await db
      .select({
        id: people.id,
        firstName: people.firstName,
        lastName: people.lastName,
      })
      .from(people)
      .where(inArray(people.id, ids));
    return new Map(
      rows.map((row) => [
        row.id,
        `${row.firstName} ${row.lastName}`.trim(),
      ]),
    );
  }

  async function findGroupsForTeam(teamId: number) {
    return db
      .select()
      .from(groups)
      .where(and(eq(groups.teamId, teamId), eq(groups.isActive, true)))
      .orderBy(asc(groups.displayOrder), asc(groups.name));
  }

  return {
    findAll,
    findById,
    findBySlug,
    findSlugs,
    create,
    update,
    remove,
    countMembersByTeam,
    countGroupsByTeam,
    countMembersByGroup,
    findProjectLeads,
    findGroupsForTeam,
  };
}

export type TeamsRepository = ReturnType<typeof createTeamsRepository>;