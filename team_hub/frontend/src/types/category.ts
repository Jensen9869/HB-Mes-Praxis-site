import { PersonCategory } from './person';

export interface Category {
  id: string;
  key: PersonCategory;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  public_visibility: boolean;
  member_count?: number;
  display_order?: number;
}
