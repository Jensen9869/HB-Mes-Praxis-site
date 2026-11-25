import type { GroupRow } from './groups.repository.js';
import type { GroupWire } from './groups.types.js';

export function toGroupWire(row: GroupRow, memberCount: number): GroupWire {
  return {
    id: row.id,
    team_id: row.teamId,
    name: row.name,
    slug: row.slug,
    description: row.description,
    display_order: row.displayOrder,
    is_active: row.isActive,
    team:
      row.teamName && row.teamSlug
        ? { id: row.teamId, name: row.teamName, slug: row.teamSlug }
        : null,
    member_count: memberCount,
  };
}