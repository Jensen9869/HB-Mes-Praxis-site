import { createHash } from 'node:crypto';

/**
 * Deterministic idempotency key for a webhook payload. External systems
 * retry webhooks on failure; this key lets us detect and skip duplicates.
 */
export function createIdempotencyKey(
  source: string,
  externalId: string | undefined,
  payload: unknown,
): string {
  return createHash('sha256')
    .update(`${source}::${externalId ?? ''}::${JSON.stringify(payload)}`)
    .digest('hex');
}