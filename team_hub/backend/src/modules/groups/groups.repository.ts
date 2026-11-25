import { and, asc, count, eq, getTableColumns } from 'drizzle-orm';
import type { DbClient } from '../../database/client.js';
import { groups, people, teams } from '../../database/schema/index.js';
import type { NewGroup } from '../../database/schema/groups.schema.js';

export interface GroupRow {
  id: number;
  teamId: number;
  name: string;
  slug: string;
  description: string | null;
  displayOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  teamName: string | null;
  teamSlug: string | null;
}

function groupColumns() {
  return {
    ...getTableColumns(groups),
    teamName: teams.name,
    teamSlug: teams.slug,
  };
}

function groupBaseQuery(db: DbClient) {
  return db
    .select(groupColumns())
    .from(groups)
    .leftJoin(teams, eq(groups.teamId, teams.id));
}

export function createGroupsRepository(db: DbClient) {
  async function findAll(query: { teamId?: number; includeInactive?: boolean } = {}) {
    const conditions = [];
    if (!query.includeInactive) {
      conditions.push(eq(groups.isActive, true));
    }
    if (query.teamId) {
      conditions.push(eq(groups.teamId, query.teamId));
    }
    return groupBaseQuery(db)
      .where(and(...conditions))
      .orderBy(asc(groups.displayOrder), asc(groups.name));
  }

  async function findById(id: number) {
    const rows = await groupBaseQuery(db)
      .where(eq(groups.id, id))
      .limit(1);
    return rows[0] ?? null;
  }

  async function findBySlug(slug: string) {
    const rows = await groupBaseQuery(db)
      .where(eq(groups.slug, slug))
      .limit(1);
    return rows[0] ?? null;
  }

  async function findSlugs(): Promise<string[]> {
    const rows = await db.select({ slug: groups.slug }).from(groups);
    return rows.map((row) => row.slug);
  }

  async function create(data: NewGroup) {
    const rows = await db.insert(groups).values(data).returning();
    const id = rows[0]?.id;
    if (!id) {
      return null;
    }
    return findById(id);
  }

  async function update(id: number, data: Partial<NewGroup>) {
    await db.update(groups).set(data).where(eq(groups.id, id));
    return findById(id);
  }

  async function remove(id: number) {
    await db.delete(groups).where(eq(groups.id, id));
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

  return {
    findAll,
    findById,
    findBySlug,
    findSlugs,
    create,
    update,
    remove,
    countMembersByGroup,
  };
}

export type GroupsRepository = ReturnType<typeof createGroupsRepository>;