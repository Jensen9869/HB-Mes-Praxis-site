export interface PaginationMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  pagination?: PaginationMeta;
  meta?: Record<string, unknown>;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: PaginationMeta;
  message?: string;
}

export interface ApiErrorDetail {
  field?: string;
  message: string;
  code?: string;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  statusCode: number;
  code?: string;
  errors?: ApiErrorDetail[];
  details?: unknown;
}

export class AppApiError extends Error {
  public statusCode: number;
  public code?: string;
  public errors?: ApiErrorDetail[];
  public details?: unknown;

  constructor(message: string, statusCode = 500, code?: string, errors?: ApiErrorDetail[], details?: unknown) {
    super(message);
    this.name = 'AppApiError';
    this.statusCode = statusCode;
    this.code = code;
    this.errors = errors;
    this.details = details;
  }
}

export interface DashboardStats {
  totalTeams: number;
  totalGroups: number;
  totalPeople: number;
  totalAssociates: number;
  totalAlumni: number;
  totalPartners: number;
  totalFounders: number;
  activeMembers: number;
  apiEnvironment?: string;
}

export interface MediaUploadResponse {
  id: string;
  url: string;
  filename: string;
  size: number;
  mimeType: string;
  createdAt?: string;
}
