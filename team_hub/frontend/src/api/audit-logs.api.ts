import { apiClient } from './client';
import { env } from '../config/env';
import { mockApiAdapter } from './mock/mockAdapter';
import { AuditLogEntry } from '../types/admin';

export interface AuditLogsQuery {
  action?: string;
  actor_id?: string;
  entity_type?: string;
  entity_id?: string;
  success?: 'true' | 'false';
  q?: string;
  page?: number;
  limit?: number;
}

export interface AuditLogsResult {
  data: AuditLogEntry[];
  pagination: {
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

export const auditLogsApi = {
  list: async (query: AuditLogsQuery = {}): Promise<AuditLogsResult> => {
    if (env.USE_MOCK_API) {
      return mockApiAdapter.listAuditLogs(query);
    }
    return apiClient.get<AuditLogsResult>('/admin/audit-logs', {
      action: query.action,
      actor_id: query.actor_id,
      entity_type: query.entity_type,
      entity_id: query.entity_id,
      success: query.success,
      q: query.q,
      page: query.page,
      limit: query.limit,
    });
  },
};