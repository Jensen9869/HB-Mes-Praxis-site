import { asc, count, eq } from 'drizzle-orm';
import type { DbClient } from '../../database/client.js';
import { media } from '../../database/schema/index.js';
import type { NewMedia } from '../../database/schema/media.schema.js';
import type { MediaRecord } from './media.types.js';

export function createMediaRepository(db: DbClient) {
  async function findAll(pagination: { limit: number; offset: number }) {
    return db
      .select()
      .from(media)
      .orderBy(asc(media.createdAt))
      .limit(pagination.limit)
      .offset(pagination.offset);
  }

  async function countAll(): Promise<number> {
    const rows = await db.select({ total: count() }).from(media);
    return rows[0]?.total ?? 0;
  }

  async function findById(id: number) {
    const rows = await db.select().from(media).where(eq(media.id, id)).limit(1);
    return rows[0] ?? null;
  }

  async function create(data: NewMedia): Promise<MediaRecord> {
    const rows = await db.insert(media).values(data).returning();
    const id = rows[0]?.id;
    const created = id ? await findById(id) : null;
    if (!created) {
      throw new Error('Failed to create media record.');
    }
    return {
      id: created.id,
      filename: created.fileName,
      mimeType: created.mimeType,
      size: created.size,
      storageKey: created.storageKey,
      url: created.url,
      altText: created.altText,
      createdAt: created.createdAt,
    };
  }

  async function remove(id: number) {
    await db.delete(media).where(eq(media.id, id));
  }

  return { findAll, countAll, findById, create, remove };
}

export type MediaRepository = ReturnType<typeof createMediaRepository>;