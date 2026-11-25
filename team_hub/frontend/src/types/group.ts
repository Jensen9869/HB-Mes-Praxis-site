import { Person } from './person';

export interface Group {
  id: string;
  team_id: string;
  name: string;
  slug: string;
  description: string;
  display_order: number;
  is_active: boolean;
  team?: {
    id: string;
    name: string;
    slug: string;
  };
  members?: Person[];
  member_count?: number;
}
