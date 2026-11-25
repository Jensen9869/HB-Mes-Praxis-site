export interface PersonWire {
  id: number;
  first_name: string;
  last_name: string;
  slug: string;
  team_id: number | null;
  team_name: string | null;
  team_slug: string | null;
  group_id: number | null;
  group_name: string | null;
  group_slug: string | null;
  role: string | null;
  bio: string | null;
  photo_url: string | null;
  linkedin_url: string | null;
  category: string | null;
  category_name: string | null;
  is_lead: boolean;
  is_active: boolean;
  display_order: number;
  // Alumni history (public-safe; internal sync/HR metadata is never exposed).
  former_team_id: number | null;
  former_team_name: string | null;
  former_team_slug: string | null;
  former_group_id: number | null;
  former_group_name: string | null;
  former_group_slug: string | null;
  completion_date: string | null;
  alumni_since: string | null;
  created_at: string;
  updated_at: string;
}

export interface PeopleListResult {
  data: PersonWire[];
  total: number;
  page: number;
  pageSize: number;
}

export interface PeopleQuery {
  team?: string;
  teamId?: number;
  teamSlug?: string;
  group?: string;
  groupId?: number;
  status?: string;
  category?: string;
  search?: string;
  q?: string;
  isActive?: boolean;
  page: number;
  limit: number;
  offset: number;
  includeInactive?: boolean;
}