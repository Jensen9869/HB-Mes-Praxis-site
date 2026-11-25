import type { PaginationMeta } from './pagination.js';

export interface ApiSuccess<T> {
  success: true;
  data: T;
  meta?: PaginationMeta;
}

export interface ApiError {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

/**
 * Consistent success envelope for all API responses.
 * Collection endpoints include pagination metadata.
 */
export function apiSuccess<T>(data: T, meta?: PaginationMeta): ApiSuccess<T> {
  return meta === undefined ? { success: true, data } : { success: true, data, meta };
}

/**
 * Consistent error envelope used by the centralized error handler.
 */
export function apiError(
  code: string,
  message: string,
  details?: unknown,
): ApiError {
  return {
    success: false,
    error: {
      code,
      message,
      ...(details !== undefined ? { details } : {}),
    },
  };
}