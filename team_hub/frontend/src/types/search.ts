import { Person } from './person';
import { Team } from './team';
import { Group } from './group';
import { Category } from './category';

export type SearchResultType = 'person' | 'team' | 'group' | 'category';

export interface UnifiedSearchResult {
  id: string;
  type: SearchResultType;
  title: string;
  subtitle: string;
  description?: string;
  url: string;
  imageUrl?: string;
  tags?: string[];
  original: Person | Team | Group | Category;
}

export interface SearchResponse {
  results: Person[];
  unifiedResults?: UnifiedSearchResult[];
  total: number;
  query: string;
  category?: string;
}
