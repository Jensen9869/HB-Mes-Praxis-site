import {
  sqliteTable,
  text,
  integer,
  index,
} from 'drizzle-orm/sqlite-core';

/**
 * Delivery log for TeamHub -> CRM/automation outbound webhooks.
 */
export const outboundWebhookDeliveries = sqliteTable(
  'outbound_webhook_deliveries',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    eventId: text('event_id').notNull().unique(),
    eventType: text('event_type').notNull(),
    destinationUrl: text('destination_url').notNull(),
    payload: text('payload').notNull(),
    status: text('status').notNull().default('pending'),
    attempts: integer('attempts').notNull().default(0),
    lastAttemptAt: text('last_attempt_at'),
    nextRetryAt: text('next_retry_at'),
    responseStatus: integer('response_status'),
    error: text('error'),
    createdAt: text('created_at').notNull().$defaultFn(() => new Date().toISOString()),
    updatedAt: text('updated_at').notNull().$defaultFn(() => new Date().toISOString()),
  },
  (table) => [
    index('outbound_deliveries_status_idx').on(table.status),
    index('outbound_deliveries_next_retry_idx').on(table.nextRetryAt),
    index('outbound_deliveries_event_type_idx').on(table.eventType),
  ],
);

export type OutboundWebhookDelivery = typeof outboundWebhookDeliveries.$inferSelect;
export type NewOutboundWebhookDelivery = typeof outboundWebhookDeliveries.$inferInsert;
