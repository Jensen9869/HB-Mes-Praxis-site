import { eq } from 'drizzle-orm';
import type { DbClient } from '../../src/database/client.js';
import { categories, people } from '../../src/database/schema/index.js';

export interface FixturePerson {
  id: number;
  firstName: string;
  lastName: string;
  slug: string;
}

export async function insertCategory(
  db: DbClient,
  data: { name: string; slug: string; isPublic?: boolean },
) {
  const inserted = await db
    .insert(categories)
    .values({
      name: data.name,
      slug: data.slug,
      isPublic: data.isPublic ?? true,
    })
    .returning();
  const id = inserted[0]!.id;
  const rows = await db.select().from(categories).where(eq(categories.id, id)).limit(1);
  return rows[0]!;
}

export async function insertPerson(
  db: DbClient,
  data: {
    firstName: string;
    lastName: string;
    slug: string;
    teamId?: number | null;
    groupId?: number | null;
    categoryId?: number | null;
    role?: string | null;
    isActive?: boolean;
  },
): Promise<FixturePerson> {
  const inserted = await db
    .insert(people)
    .values({
      firstName: data.firstName,
      lastName: data.lastName,
      slug: data.slug,
      teamId: data.teamId ?? null,
      groupId: data.groupId ?? null,
      categoryId: data.categoryId ?? null,
      role: data.role ?? null,
      isActive: data.isActive ?? true,
    })
    .returning();
  const id = inserted[0]!.id;
  return { id, firstName: data.firstName, lastName: data.lastName, slug: data.slug };
}