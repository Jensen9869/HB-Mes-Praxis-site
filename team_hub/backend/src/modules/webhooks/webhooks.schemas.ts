import { z } from 'zod';

const dateStringSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'must be YYYY-MM-DD');

const personDataSchema = z.object({
  // Profile fields are required only for upsert-style events; targeted
  // change events (completed/deleted/status_changed/...) carry just the
  // fields they mutate, so optionality is enforced per-event below.
  firstName: z.string().trim().min(1).max(100).optional(),
  lastName: z.string().trim().max(100).optional(),
  // Resolution prefers slugs, then falls back to normalized name matching
  // so external systems can send either (spec section 14).
  teamSlug: z.string().trim().max(180).optional(),
  groupSlug: z.string().trim().max(200).optional(),
  teamName: z.string().trim().max(180).optional(),
  groupName: z.string().trim().max(200).optional(),
  categorySlug: z.string().trim().max(180).optional(),
  role: z.string().trim().max(200).optional(),
  bio: z.string().trim().max(5000).optional(),
  photoUrl: z.string().url().max(500).optional(),
  linkedinUrl: z.string().url().max(500).optional(),
  // Lifecycle inputs honoured by person.completed / upsert events.
  startDate: dateStringSchema.optional(),
  expectedEndDate: dateStringSchema.optional(),
  completionDate: dateStringSchema.optional(),
  continuesWithBm: z.boolean().optional(),
});

/**
 * Event types understood by POST /api/v1/webhooks/people. Upsert-style
 * events carry full profile data; targeted events mutate a single field on
 * an existing person identified by (source, externalId).
 */
export const webhookEventTypes = [
  'person.upserted',
  'person.created',
  'person.updated',
  'person.completed',
  'person.deleted',
  'person.status_changed',
  'person.team_changed',
  'person.group_changed',
  'person.photo_updated',
] as const;

/**
 * Normalized webhook payload accepted by POST /api/v1/webhooks/people.
 * External automation (n8n/Zapier/Pabbly/Integrately, HR, CRM) maps its
 * fields into this shape.
 *
 * Identity: (source, externalId) - e.g. source="crm", externalId="CRM-12345".
 * The production specification names these sourceSystem/sourceRecordId;
 * both spellings are accepted. `eventId` enables provider-level duplicate
 * suppression when the sender supplies one.
 */
export const webhookPersonSchema = z.preprocess(
  (raw) => {
    if (typeof raw !== 'object' || raw === null) return raw;
    const input = raw as Record<string, unknown>;
    const normalized: Record<string, unknown> = { ...input };
    if (normalized.source === undefined && typeof input.sourceSystem === 'string') {
      normalized.source = input.sourceSystem;
    }
    if (
      normalized.externalId === undefined &&
      typeof input.sourceRecordId === 'string'
    ) {
      normalized.externalId = input.sourceRecordId;
    }
    delete normalized.sourceSystem;
    delete normalized.sourceRecordId;
    return normalized;
  },
  z.object({
    source: z.string().trim().min(1).max(100),
    eventType: z.enum(webhookEventTypes).default('person.upserted'),
    externalId: z.string().trim().max(200).optional(),
    eventId: z.string().trim().max(200).optional(),
    timestamp: z.string().datetime({ offset: true }).optional(),
    data: personDataSchema,
  }).superRefine((payload, ctx) => {
    // Upsert-style deliveries carry a full profile; targeted events do not.
    if (
      payload.eventType === 'person.upserted' ||
      payload.eventType === 'person.created' ||
      payload.eventType === 'person.updated'
    ) {
      if (!payload.data.firstName || payload.data.firstName.trim() === '') {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['data', 'firstName'],
          message: 'firstName is required for profile upsert events',
        });
      }
    }
  }),
);

export type WebhookPersonInput = z.infer<typeof webhookPersonSchema>;
