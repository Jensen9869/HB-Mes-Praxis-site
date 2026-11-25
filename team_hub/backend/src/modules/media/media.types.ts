export interface MediaRecord {
  id: number;
  filename: string;
  mimeType: string;
  size: number;
  storageKey: string;
  url: string;
  altText: string | null;
  createdAt: string;
}

export interface MediaListResult {
  data: MediaRecord[];
  total: number;
}