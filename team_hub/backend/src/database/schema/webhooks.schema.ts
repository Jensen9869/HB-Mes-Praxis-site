import {
  sqliteTable,
  text,
  integer,
  index,
} from 'drizzle-orm/sqlite-core';

export const webhookEvents = sqliteTable(
  'webhook_events',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    source: text('source').notNull(),
    eventType: text('event_type').notNull(),
    externalId: text('external_id'),
    idempotencyKey: text('idempotency_key').notNull().unique(),
    payload: text('payload').notNull(),
    status: text('status').notNull().default('pending'),
    processedAt: text('processed_at'),
    error: text('error'),
    createdAt: text('created_at').notNull().$defaultFn(() => new Date().toISOString()),
  },
  (table) => [
    index('webhook_events_source_idx').on(table.source),
    index('webhook_events_external_id_idx').on(table.externalId),
    index('webhook_events_status_idx').on(table.status),
  ],
);

export type WebhookEvent = typeof webhookEvents.$inferSelect;
export type NewWebhookEvent = typeof webhookEvents.$inferInsert;
