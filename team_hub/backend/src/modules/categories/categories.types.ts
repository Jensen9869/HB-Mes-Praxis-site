export interface CategoryWire {
  id: number;
  key: string;
  name: string;
  slug: string;
  tagline: string | null;
  description: string | null;
  public_visibility: boolean;
  member_count: number;
  display_order: number;
}