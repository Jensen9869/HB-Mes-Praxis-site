import type { CategoryRow } from './categories.repository.js';
import type { CategoryWire } from './categories.types.js';

export function toCategoryWire(row: CategoryRow, memberCount = 0): CategoryWire {
  return {
    id: row.id,
    key: row.slug,
    name: row.name,
    slug: row.slug,
    tagline: row.tagline ?? null,
    description: row.description,
    public_visibility: row.isPublic,
    member_count: memberCount,
    display_order: row.displayOrder,
  };
}