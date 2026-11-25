import { createHmac, createHash } from 'node:crypto';
import { and, asc, eq, lte, isNotNull, sql } from 'drizzle-orm';
import type { DbClient } from '../../database/client.js';
import { outboundWebhookDeliveries } from '../../database/schema/index.js';
import { getEnv } from '../../config/env.js';
import { getLogger } from '../../shared/utils/logger.js';
import type { PersonWire } from '../people/people.types.js';
import type { PersonEventEmitter } from '../people/people.service.js';

const logger = getLogger();

export interface OutboundWebhookOptions {
  /** Injectable fetch for tests; defaults to globalThis.fetch. */
  fetchImpl?: typeof fetch;
  now?: () => Date;
}

interface OutboundConfig {
  url: string;
  secret: string;
  timeoutMs: number;
  maxRetries: number;
  backoffMs: number;
}

/**
 * Read fresh from process.env on every call rather than through the cached
 * typed env: destination configuration may legitimately change while the
 * process is running (and tests configure it after boot). Values are still
 * validated by the env schema at startup.
 */
function resolveConfig(): OutboundConfig | null {
  const url = process.env.OUTBOUND_WEBHOOK_URL?.trim();
  if (!url) {
    return null;
  }
  const num = (value: string | undefined, fallback: number) => {
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
  };
  return {
    url,
    // Falls back to the inbound secret so a destination always receives a
    // verifiable signature without requiring extra configuration.
    secret:
      process.env.OUTBOUND_WEBHOOK_SIGNING_SECRET ??
      process.env.WEBHOOK_SECRET ??
      getEnv().WEBHOOK_SECRET,
    timeoutMs: num(process.env.WEBHOOK_TIMEOUT_MS, 10_000),
    maxRetries: Number(process.env.WEBHOOK_MAX_RETRIES ?? 3),
    backoffMs: num(process.env.WEBHOOK_RETRY_BACKOFF_MS, 30_000),
  };
}

export function isOutboundConfigured(): boolean {
  return resolveConfig() !== null;
}

function buildEventId(eventType: string, person: PersonWire): string {
  // Deterministic per (event, person state): re-emitting an unchanged
  // person deduplicates at the storage layer.
  return createHash('sha256')
    .update(`${eventType}::${person.id}::${person.updated_at}`)
    .digest('hex');
}

/**
 * TeamHub -> CRM/automation outbound webhook dispatcher (spec sections
 * 15-18). Provider-agnostic: a single configured destination URL receives
 * HMAC-signed JSON for relevant person events. Deliveries are recorded in
 * outbound_webhook_deliveries with bounded retries and exponential backoff;
 * nothing here can block or fail the originating API operation.
 */
export function createOutboundWebhookService(
  db: DbClient,
  options: OutboundWebhookOptions = {},
) {
  const fetchImpl = options.fetchImpl ?? globalThis.fetch;
  const now = options.now ?? (() => new Date());

  function sign(body: string, secret: string): string {
    return createHmac('sha256', secret).update(body).digest('hex');
  }

  /**
   * Queues an event for delivery. Never throws: emission failures must not
   * break the primary operation (mirrors the audit logger's philosophy).
   */
  function emitPersonEvent(eventType: string, person: PersonWire): void {
    const config = resolveConfig();
    if (!config) {
      return;
    }
    const eventId = buildEventId(eventType, person);
    const payload = {
      id: eventId,
      event: eventType,
      source: 'teamhub',
      emittedAt: new Date().toISOString(),
      data: person,
    };
    void (async () => {
      try {
        await db
          .insert(outboundWebhookDeliveries)
          .values({
            eventId,
            eventType,
            destinationUrl: config.url,
            payload: JSON.stringify(payload),
          })
          .onConflictDoNothing({ target: outboundWebhookDeliveries.eventId });
        await attemptDeliveryById(eventId);
      } catch (error) {
        logger.error({ err: error }, 'Failed to enqueue outbound webhook');
      }
    })();
  }

  async function attemptDeliveryById(eventId: string): Promise<void> {
    const rows = await db
      .select()
      .from(outboundWebhookDeliveries)
      .where(eq(outboundWebhookDeliveries.eventId, eventId))
      .limit(1);
    const delivery = rows[0];
    if (!delivery || delivery.status === 'delivered') {
      return;
    }
    await attemptDelivery(delivery);
  }

  async function attemptDelivery(delivery: {
    id: number;
    eventId: string;
    eventType: string;
    destinationUrl: string;
    payload: unknown;
    attempts: number;
  }): Promise<void> {
    const config = resolveConfig();
    if (!config) {
      return;
    }

    // Drivers may hand the json column back as a stored string; normalize
    // so the wire body is exactly one layer of JSON.
    const stored = delivery.payload;
    const normalized =
      typeof stored === 'string' ? (JSON.parse(stored) as unknown) : stored;
    const body = JSON.stringify(normalized);
    const signature = sign(body, config.secret);
    const attemptNumber = delivery.attempts + 1;

    try {
      const response = await fetchImpl(delivery.destinationUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-TeamHub-Event': delivery.eventType,
          'X-TeamHub-Delivery': delivery.eventId,
          'X-Webhook-Signature': signature,
        },
        body,
        signal: AbortSignal.timeout(config.timeoutMs),
      });
      if (!response.ok) {
        throw new Error(`Destination responded ${response.status}`);
      }
      await db
        .update(outboundWebhookDeliveries)
        .set({
          status: 'delivered',
          attempts: attemptNumber,
          lastAttemptAt: now().toISOString(),
          nextRetryAt: null,
          responseStatus: response.status,
          error: null,
        })
        .where(eq(outboundWebhookDeliveries.id, delivery.id));
      logger.info(
        { eventId: delivery.eventId, eventType: delivery.eventType },
        'Outbound webhook delivered',
      );
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Delivery failed';
      const exhausted = attemptNumber > config.maxRetries;
      await db
        .update(outboundWebhookDeliveries)
        .set({
          status: exhausted ? 'failed' : 'pending',
          attempts: attemptNumber,
          lastAttemptAt: now().toISOString(),
          nextRetryAt: exhausted
            ? null
            : new Date(now().getTime() + config.backoffMs * attemptNumber).toISOString(),
          error: message,
        })
        .where(eq(outboundWebhookDeliveries.id, delivery.id));
      logger.warn(
        { eventId: delivery.eventId, err: message, attempt: attemptNumber },
        exhausted ? 'Outbound webhook failed permanently' : 'Outbound webhook retry scheduled',
      );
    }
  }

  /**
   * Processes pending deliveries whose retry delay has elapsed. Fresh
   * emissions (next_retry_at IS NULL) are excluded: their initial attempt
   * belongs to the emitting call, never to the sweep.
   */
  async function processDueDeliveries(limit = 10): Promise<number> {
    const rows = await db
      .select()
      .from(outboundWebhookDeliveries)
      .where(
        and(
          eq(outboundWebhookDeliveries.status, 'pending'),
          isNotNull(outboundWebhookDeliveries.nextRetryAt),
          lte(outboundWebhookDeliveries.nextRetryAt, now().toISOString()),
        ),
      )
      .orderBy(asc(outboundWebhookDeliveries.id))
      .limit(limit);
    for (const delivery of rows) {
      await attemptDelivery(delivery);
    }
    return rows.length;
  }

  return {
    emitPersonEvent,
    attemptDeliveryById,
    processDueDeliveries,
  };
}

export type OutboundWebhookService = ReturnType<typeof createOutboundWebhookService>;

let loopStarted = false;

/** Starts the in-process retry poller (no-op when already running). */
export function startOutboundRetryLoop(db: DbClient): void {
  if (loopStarted) {
    return;
  }
  loopStarted = true;
  const service = createOutboundWebhookService(db);
  setInterval(() => {
    service.processDueDeliveries().catch((error) => {
      logger.error({ err: error }, 'Outbound webhook retry sweep failed');
    });
  }, 30_000).unref();
}

/**
 * Emitter adapter for PeopleService. Note the wiring policy: admin and
 * scheduled-lifecycle paths emit; inbound-webhook-originated writes do NOT
 * re-emit, so a CRM never receives an echo of what it just sent us.
 */
export function createPersonEventEmitter(db: DbClient): PersonEventEmitter {
  const service = createOutboundWebhookService(db);
  return (eventType, person) => service.emitPersonEvent(eventType, person);
}
