export interface PaginationParams {
  page: number;
  limit: number;
  offset: number;
}

export interface PaginationMeta {
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

export function getPagination(query: Record<string, unknown>): PaginationParams {
  const rawPage = typeof query.page === 'string' ? query.page : undefined;
  const rawLimit = typeof query.limit === 'string' ? query.limit : undefined;

  const page = Math.max(1, Math.floor(Number(rawPage) || DEFAULT_PAGE));
  const limit = Math.min(
    MAX_LIMIT,
    Math.max(1, Math.floor(Number(rawLimit) || DEFAULT_LIMIT)),
  );

  return { page, limit, offset: (page - 1) * limit };
}

export function buildPaginationMeta(
  total: number,
  params: PaginationParams,
): PaginationMeta {
  const totalPages = total === 0 ? 0 : Math.ceil(total / params.limit);
  return {
    total,
    page: params.page,
    pageSize: params.limit,
    totalPages,
    hasNextPage: params.page < totalPages,
    hasPrevPage: params.page > 1,
  };
}