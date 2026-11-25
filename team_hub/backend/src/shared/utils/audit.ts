import type { DbClient } from '../../database/client.js';
import { auditLogs } from '../../database/schema/index.js';
import { getLogger } from './logger.js';

export interface AuditEntry {
  actorId?: string | null;
  action: string;
  entityType?: string | null;
  entityId?: string | number | null;
  success?: boolean | null;
  ip?: string | null;
  userAgent?: string | null;
  metadata?: unknown;
}

/**
 * Writes an entry to the audit log. Failures are logged but never propagated:
 * audit logging must not break the primary operation it accompanies.
 */
export function createAuditLogger(db: DbClient) {
  const logger = getLogger();

  return {
    async log(entry: AuditEntry) {
      try {
        await db.insert(auditLogs).values({
          actorId: entry.actorId ?? null,
          action: entry.action,
          entityType: entry.entityType ?? null,
          entityId:
            entry.entityId === undefined || entry.entityId === null
              ? null
              : String(entry.entityId),
          success: entry.success ?? null,
          ip: entry.ip ?? null,
          userAgent: entry.userAgent ?? null,
          metadata: entry.metadata === undefined ? null : JSON.stringify(entry.metadata),
        });
      } catch (error) {
        logger.error(
          { err: error, entry },
          'Failed to write audit log entry',
        );
      }
    },
  };
}

export type AuditLogger = ReturnType<typeof createAuditLogger>;