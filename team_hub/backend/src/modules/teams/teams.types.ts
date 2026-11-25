import type { PersonWire } from '../people/people.types.js';

export interface TeamWire {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  photo_url: string | null;
  project_lead_id: number | null;
  project_lead_name: string | null;
  capabilities: string[];
  display_order: number;
  is_active: boolean;
  member_count: number;
  group_count: number;
}

export interface TeamGroupWire {
  id: number;
  team_id: number;
  name: string;
  slug: string;
  description: string | null;
  display_order: number;
  is_active: boolean;
  member_count: number;
  members: PersonWire[];
}

export interface TeamDetailWire extends TeamWire {
  created_at: string;
  updated_at: string;
  groups: TeamGroupWire[];
  members: PersonWire[];
  project_lead: PersonWire | null;
}