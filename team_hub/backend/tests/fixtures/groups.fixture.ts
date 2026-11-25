import { eq } from 'drizzle-orm';
import type { DbClient } from '../../src/database/client.js';
import { groups } from '../../src/database/schema/index.js';

export interface FixtureGroup {
  id: number;
  name: string;
  slug: string;
  teamId: number;
}

export async function insertGroup(
  db: DbClient,
  data: { teamId: number; name: string; slug: string; displayOrder?: number },
): Promise<FixtureGroup> {
  const inserted = await db
    .insert(groups)
    .values({
      teamId: data.teamId,
      name: data.name,
      slug: data.slug,
      displayOrder: data.displayOrder ?? 0,
    })
    .returning();
  const id = inserted[0]!.id;
  return { id, name: data.name, slug: data.slug, teamId: data.teamId };
}

export async function getGroupBySlug(db: DbClient, slug: string) {
  const rows = await db.select().from(groups).where(eq(groups.slug, slug)).limit(1);
  return rows[0] ?? null;
}