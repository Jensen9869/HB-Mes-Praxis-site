import { eq } from 'drizzle-orm';
import type { DbClient } from '../../src/database/client.js';
import { teams } from '../../src/database/schema/index.js';

export interface FixtureTeam {
  id: number;
  name: string;
  slug: string;
}

export async function insertTeam(
  db: DbClient,
  data: { name: string; slug: string; description?: string; displayOrder?: number },
): Promise<FixtureTeam> {
  const inserted = await db
    .insert(teams)
    .values({
      name: data.name,
      slug: data.slug,
      description: data.description ?? null,
      displayOrder: data.displayOrder ?? 0,
    })
    .returning();
  const id = inserted[0]!.id;
  return { id, name: data.name, slug: data.slug };
}

export async function getTeamBySlug(db: DbClient, slug: string) {
  const rows = await db.select().from(teams).where(eq(teams.slug, slug)).limit(1);
  return rows[0] ?? null;
}