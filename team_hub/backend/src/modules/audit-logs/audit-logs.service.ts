import { and, desc, eq, like, or, sql } from 'drizzle-orm';
import type { DbClient } from '../../database/client.js';
import { auditLogs, type AuditLog } from '../../database/schema/index.js';
import {
  buildPaginationMeta,
  getPagination,
  type PaginationMeta,
} from '../../shared/utils/pagination.js';
import type { AuditLogsQueryInput } from './audit-logs.schemas.js';

export interface AuditLogWire {
  id: number;
  actor_id: string | null;
  action: string;
  entity_type: string | null;
  entity_id: string | null;
  success: boolean | null;
  ip: string | null;
  user_agent: string | null;
  metadata: unknown;
  created_at: string;
}

export interface AuditLogsListResult {
  data: AuditLogWire[];
  pagination: PaginationMeta;
}

function parseMetadata(raw: unknown): unknown {
  if (raw == null) {
    return null;
  }
  if (typeof raw === 'string') {
    try {
      return JSON.parse(raw) as unknown;
    } catch {
      return raw;
    }
  }
  return raw;
}

function toWire(row: AuditLog): AuditLogWire {
  return {
    id: row.id,
    actor_id: row.actorId,
    action: row.action,
    entity_type: row.entityType,
    entity_id: row.entityId,
    success: row.success,
    ip: row.ip,
    user_agent: row.userAgent,
    metadata: parseMetadata(row.metadata),
    created_at: row.createdAt,
  };
}

export function createAuditLogsService(db: DbClient) {
  async function list(query: AuditLogsQueryInput): Promise<AuditLogsListResult> {
    const pagination = getPagination(query);
    const conditions = [];

    if (query.action) {
      conditions.push(eq(auditLogs.action, query.action));
    }
    if (query.actor_id) {
      conditions.push(eq(auditLogs.actorId, query.actor_id));
    }
    if (query.entity_type) {
      conditions.push(eq(auditLogs.entityType, query.entity_type));
    }
    if (query.entity_id) {
      conditions.push(eq(auditLogs.entityId, query.entity_id));
    }
    if (query.success === 'true') {
      conditions.push(eq(auditLogs.success, true));
    } else if (query.success === 'false') {
      conditions.push(eq(auditLogs.success, false));
    }
    if (query.q) {
      const term = `%${query.q}%`;
      conditions.push(
        or(
          like(auditLogs.actorId, term),
          like(auditLogs.action, term),
          like(auditLogs.entityType, term),
        ),
      );
    }

    const where = conditions.length > 0 ? and(...conditions) : undefined;

    const [rows, total] = await Promise.all([
      db
        .select()
        .from(auditLogs)
        .where(where)
        .orderBy(desc(auditLogs.createdAt), desc(auditLogs.id))
        .limit(pagination.limit)
        .offset(pagination.offset),
      db
        .select({ count: sql<number>`count(*)` })
        .from(auditLogs)
        .where(where),
    ]);

    return {
      data: rows.map(toWire),
      pagination: buildPaginationMeta(total[0]?.count ?? 0, pagination),
    };
  }

  return { list };
}

export type AuditLogsService = ReturnType<typeof createAuditLogsService>;