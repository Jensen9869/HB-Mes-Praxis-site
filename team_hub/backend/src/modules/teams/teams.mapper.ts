import type { Team } from '../../database/schema/teams.schema.js';
import type { TeamWire } from './teams.types.js';

function parseCapabilities(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value;
  }
  if (typeof value === 'string') {
    try {
      const parsed: unknown = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

export interface TeamCounts {
  memberCount: number;
  groupCount: number;
  projectLeadName: string | null;
}

export function toTeamWire(row: Team, counts: TeamCounts): TeamWire {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    photo_url: row.photo,
    project_lead_id: row.projectLeadId,
    project_lead_name: counts.projectLeadName,
    capabilities: parseCapabilities(row.capabilities),
    display_order: row.displayOrder,
    is_active: row.isActive,
    member_count: counts.memberCount,
    group_count: counts.groupCount,
  };
}