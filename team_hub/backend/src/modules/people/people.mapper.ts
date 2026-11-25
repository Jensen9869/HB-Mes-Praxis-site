import type { PersonRow } from './people.repository.js';
import type { PersonWire } from './people.types.js';

function toIsoDate(value: string | null): string | null {
  return value ? value.slice(0, 10) : null;
}

export function toPersonWire(row: PersonRow): PersonWire {
  return {
    id: row.id,
    first_name: row.firstName,
    last_name: row.lastName,
    slug: row.slug,
    team_id: row.teamId,
    team_name: row.teamName,
    team_slug: row.teamSlug,
    group_id: row.groupId,
    group_name: row.groupName,
    group_slug: row.groupSlug,
    role: row.role,
    bio: row.bio,
    photo_url: row.photoUrl,
    linkedin_url: row.linkedinUrl,
    category: row.categorySlug,
    category_name: row.categoryName,
    is_lead: row.isLead,
    is_active: row.isActive,
    display_order: row.displayOrder,
    former_team_id: row.formerTeamId,
    former_team_name: row.formerTeamName,
    former_team_slug: row.formerTeamSlug,
    former_group_id: row.formerGroupId,
    former_group_name: row.formerGroupName,
    former_group_slug: row.formerGroupSlug,
    completion_date: toIsoDate(row.completionDate),
    alumni_since: toIsoDate(row.alumniSince),
    created_at: row.createdAt,
    updated_at: row.updatedAt,
  };
}