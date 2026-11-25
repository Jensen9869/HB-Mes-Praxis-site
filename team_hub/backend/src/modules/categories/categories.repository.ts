import { and, asc, count, eq } from 'drizzle-orm';
import type { DbClient } from '../../database/client.js';
import { categories, people } from '../../database/schema/index.js';
import type { NewCategory } from '../../database/schema/categories.schema.js';

export interface CategoryRow {
  id: number;
  name: string;
  slug: string;
  tagline: string | null;
  description: string | null;
  isPublic: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export function createCategoriesRepository(db: DbClient) {
  async function findAll(options: { includeHidden?: boolean } = {}) {
    const conditions = [];
    if (!options.includeHidden) {
      conditions.push(eq(categories.isPublic, true));
    }
    return db
      .select()
      .from(categories)
      .where(and(...conditions))
      .orderBy(asc(categories.displayOrder), asc(categories.name));
  }

  async function countMembersByCategory(): Promise<Map<number, number>> {
    const rows = await db
      .select({ categoryId: people.categoryId, count: count() })
      .from(people)
      .where(eq(people.isActive, true))
      .groupBy(people.categoryId);
    return new Map(
      rows
        .filter((row) => row.categoryId !== null)
        .map((row) => [row.categoryId as number, row.count]),
    );
  }

  async function findById(id: number) {
    const rows = await db
      .select()
      .from(categories)
      .where(eq(categories.id, id))
      .limit(1);
    return rows[0] ?? null;
  }

  async function findBySlug(slug: string) {
    const rows = await db
      .select()
      .from(categories)
      .where(eq(categories.slug, slug))
      .limit(1);
    return rows[0] ?? null;
  }

  async function findSlugs(): Promise<string[]> {
    const rows = await db.select({ slug: categories.slug }).from(categories);
    return rows.map((row) => row.slug);
  }

  async function create(data: NewCategory) {
    const rows = await db.insert(categories).values(data).returning();
    const id = rows[0]?.id;
    if (!id) {
      return null;
    }
    return findById(id);
  }

  async function update(id: number, data: Partial<NewCategory>) {
    await db.update(categories).set(data).where(eq(categories.id, id));
    return findById(id);
  }

  async function remove(id: number) {
    await db.delete(categories).where(eq(categories.id, id));
  }

  return {
    findAll,
    countMembersByCategory,
    findById,
    findBySlug,
    findSlugs,
    create,
    update,
    remove,
  };
}

export type CategoriesRepository = ReturnType<typeof createCategoriesRepository>;