import type { DbClient } from '../../database/client.js';
import { AppError, ErrorCodes } from '../../shared/errors/index.js';
import { buildUniqueEntitySlug } from '../../shared/utils/slug.js';
import type { AuditLogger } from '../../shared/utils/audit.js';
import {
  createCategoriesRepository,
  type CategoriesRepository,
} from './categories.repository.js';
import { toCategoryWire } from './categories.mapper.js';
import type {
  CreateCategoryInput,
  UpdateCategoryInput,
} from './categories.schemas.js';
import type { CategoryWire } from './categories.types.js';

export function createCategoriesService(db: DbClient, audit: AuditLogger) {
  const repo: CategoriesRepository = createCategoriesRepository(db);

  async function list(options: { includeHidden?: boolean }): Promise<CategoryWire[]> {
    const [rows, memberCounts] = await Promise.all([
      repo.findAll({ includeHidden: options.includeHidden }),
      repo.countMembersByCategory(),
    ]);
    return rows.map((row) => toCategoryWire(row, memberCounts.get(row.id) ?? 0));
  }

  async function getBySlug(slug: string): Promise<CategoryWire> {
    const [row, memberCounts] = await Promise.all([
      repo.findBySlug(slug),
      repo.countMembersByCategory(),
    ]);
    if (!row) {
      throw new AppError('Category not found.', 404, ErrorCodes.NOT_FOUND);
    }
    return toCategoryWire(row, memberCounts.get(row.id) ?? 0);
  }

  async function create(input: CreateCategoryInput, actor: string): Promise<CategoryWire> {
    const existingSlugs = await repo.findSlugs();
    const slug = input.key?.trim() || buildUniqueEntitySlug(input.name, existingSlugs);
    const row = await repo.create({
      name: input.name,
      slug,
      tagline: input.tagline ?? null,
      description: input.description ?? null,
      isPublic: input.public_visibility,
      displayOrder: input.display_order,
    });
    if (!row) {
      throw new AppError('Failed to create category.', 500, ErrorCodes.INTERNAL_ERROR);
    }
    await audit.log({
      actorId: actor,
      action: 'category.created',
      entityType: 'category',
      entityId: row.id,
      metadata: { slug, name: input.name },
    });
    return toCategoryWire(row);
  }

  async function update(
    id: number,
    input: UpdateCategoryInput,
    actor: string,
  ): Promise<CategoryWire> {
    const existing = await repo.findById(id);
    if (!existing) {
      throw new AppError('Category not found.', 404, ErrorCodes.NOT_FOUND);
    }

    const data: Record<string, unknown> = {};
    if (input.name !== undefined) {
      data.name = input.name;
      data.slug = buildUniqueEntitySlug(input.name, await repo.findSlugs());
    }
    if (input.tagline !== undefined) data.tagline = input.tagline ?? null;
    if (input.description !== undefined) data.description = input.description ?? null;
    if (input.public_visibility !== undefined) data.isPublic = input.public_visibility;
    if (input.display_order !== undefined) data.displayOrder = input.display_order;

    const row = await repo.update(id, data);
    if (!row) {
      throw new AppError('Failed to update category.', 500, ErrorCodes.INTERNAL_ERROR);
    }
    await audit.log({
      actorId: actor,
      action: 'category.updated',
      entityType: 'category',
      entityId: id,
      metadata: input,
    });
    return toCategoryWire(row);
  }

  async function remove(id: number, actor: string): Promise<void> {
    const existing = await repo.findById(id);
    if (!existing) {
      throw new AppError('Category not found.', 404, ErrorCodes.NOT_FOUND);
    }
    await repo.remove(id);
    await audit.log({
      actorId: actor,
      action: 'category.deleted',
      entityType: 'category',
      entityId: id,
    });
  }

  return { list, getBySlug, create, update, remove };
}

export type CategoriesService = ReturnType<typeof createCategoriesService>;