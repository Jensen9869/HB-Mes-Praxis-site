import { describe, expect, it } from 'vitest';
import {
  buildPaginationMeta,
  getPagination,
} from '../../src/shared/utils/pagination.js';

describe('getPagination', () => {
  it('applies defaults', () => {
    expect(getPagination({})).toEqual({ page: 1, limit: 20, offset: 0 });
  });

  it('parses page and limit', () => {
    expect(getPagination({ page: '3', limit: '10' })).toEqual({
      page: 3,
      limit: 10,
      offset: 20,
    });
  });

  it('clamps limit to 100', () => {
    expect(getPagination({ limit: '500' }).limit).toBe(100);
  });

  it('rejects zero/negative values', () => {
    expect(getPagination({ page: '0', limit: '-5' })).toEqual({
      page: 1,
      limit: 1,
      offset: 0,
    });
  });
});

describe('buildPaginationMeta', () => {
  it('builds meta for a full page', () => {
    const params = getPagination({ page: '1', limit: '20' });
    expect(buildPaginationMeta(45, params)).toEqual({
      total: 45,
      page: 1,
      pageSize: 20,
      totalPages: 3,
      hasNextPage: true,
      hasPrevPage: false,
    });
  });

  it('handles empty results', () => {
    const params = getPagination({ page: '1', limit: '20' });
    expect(buildPaginationMeta(0, params)).toEqual({
      total: 0,
      page: 1,
      pageSize: 20,
      totalPages: 0,
      hasNextPage: false,
      hasPrevPage: false,
    });
  });
});