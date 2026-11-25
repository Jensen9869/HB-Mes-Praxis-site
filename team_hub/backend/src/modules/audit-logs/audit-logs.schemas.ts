import { z } from 'zod';

export const auditLogsQuerySchema = z.object({
  action: z.string().trim().max(100).optional(),
  actor_id: z.string().trim().max(100).optional(),
  entity_type: z.string().trim().max(100).optional(),
  entity_id: z.string().trim().max(100).optional(),
  success: z.enum(['true', 'false']).optional(),
  q: z.string().trim().max(200).optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
});

export type AuditLogsQueryInput = z.infer<typeof auditLogsQuerySchema>;