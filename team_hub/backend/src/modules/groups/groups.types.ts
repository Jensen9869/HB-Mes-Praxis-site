import type { PersonWire } from '../people/people.types.js';

export interface GroupWire {
  id: number;
  team_id: number;
  name: string;
  slug: string;
  description: string | null;
  display_order: number;
  is_active: boolean;
  team: { id: number; name: string; slug: string } | null;
  member_count: number;
}

export interface GroupDetailWire extends GroupWire {
  created_at: string;
  updated_at: string;
  members: PersonWire[];
}