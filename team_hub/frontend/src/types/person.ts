export type PersonCategory = 'associates' | 'alumni' | 'partners' | 'founders' | 'employees';

export interface Person {
  id: string;
  first_name: string;
  last_name: string;
  slug: string;
  team_id: string;
  team_name?: string;
  team_slug?: string;
  group_id: string;
  group_name?: string;
  group_slug?: string;
  role: string;
  bio: string;
  photo_url: string;
  linkedin_url?: string;
  category: PersonCategory;
  category_name?: string;
  is_lead?: boolean;
  is_active: boolean;
  display_order: number;
  // Alumni history (public-safe; spec sections 8-9).
  former_team_id?: number | null;
  former_team_name?: string | null;
  former_team_slug?: string | null;
  former_group_id?: number | null;
  former_group_name?: string | null;
  former_group_slug?: string | null;
  completion_date?: string | null;
  alumni_since?: string | null;
  // Admin lifecycle dates (internal, not public — persisted via admin API).
  start_date?: string | null;
  expected_end_date?: string | null;
  created_at: string;
  updated_at: string;
}

/** Alumni grouped by former team (GET /api/v1/alumni). */
export interface AlumniTeamGroup {
  team_slug: string | null;
  team_name: string | null;
  members: Person[];
}

export interface AlumniDirectory {
  teams: AlumniTeamGroup[];
  unassigned: Person[];
  total: number;
}

export interface PersonFormData {
  first_name: string;
  last_name: string;
  team_id: string;
  group_id: string;
  role: string;
  bio: string;
  photo_url: string;
  linkedin_url?: string;
  category: PersonCategory;
  is_lead?: boolean;
  is_active: boolean;
  display_order: number;
  start_date?: string | null;
  expected_end_date?: string | null;
}
