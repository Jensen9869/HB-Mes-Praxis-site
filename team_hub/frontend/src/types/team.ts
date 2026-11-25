import { Group } from './group';
import { Person } from './person';

export interface Team {
  id: string;
  name: string;
  slug: string;
  description: string;
  photo_url: string;
  project_lead_id?: string;
  project_lead_name?: string;
  capabilities?: string[];
  display_order: number;
  is_active: boolean;
  member_count?: number;
  group_count?: number;
}

export interface TeamDetail extends Team {
  groups: Group[];
  members: Person[];
  project_lead?: Person | null;
}

