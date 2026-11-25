import type { z } from 'zod';
import type { webhookPersonSchema } from './webhooks.schemas.js';
import type { PersonWire } from '../people/people.types.js';

export type WebhookPersonPayload = z.infer<typeof webhookPersonSchema>;

export interface WebhookProcessingResult {
  duplicate: boolean;
  person: PersonWire | null;
  /** Non-fatal resolution notices (e.g. unknown team name). */
  warnings: string[];
}