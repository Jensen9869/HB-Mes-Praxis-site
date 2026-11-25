import type { DbClient } from '../../database/client.js';
import { engagements } from '../../database/schema/index.js';
import { desc, eq } from 'drizzle-orm';

export function createEngagementsRepository(db: DbClient) {
  async function create(data: typeof engagements.$inferInsert) {
    const rows = await db.insert(engagements).values(data).returning();
    const id = rows[0]?.id;
    if (!id) return null;
    const fetched = await db.select().from(engagements).where(eq(engagements.id, id)).limit(1);
    return fetched[0] ?? null;
  }

  async function listByPersonId(personId: number) {
    return db
      .select()
      .from(engagements)
      .where(eq(engagements.personId, personId))
      .orderBy(desc(engagements.createdAt), desc(engagements.id));
  }

  async function findByPersonId(personId: number) {
    return listByPersonId(personId);
  }

  return { create, listByPersonId, findByPersonId };
}

export type EngagementsRepository = ReturnType<typeof createEngagementsRepository>;
