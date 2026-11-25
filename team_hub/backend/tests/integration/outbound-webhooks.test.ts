import { createHmac } from 'node:crypto';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { insertCategory } from '../fixtures/people.fixture.js';
import {
  createTestApp,
  resetAllTables,
  type TestApp,
} from '../helpers/test-app.js';

const ADMIN_KEY =
  process.env.ADMIN_API_KEY ?? 'bm-teamhub-dev-admin-key-change-me';
const WEBHOOK_SECRET =
  process.env.WEBHOOK_SECRET ?? 'bm-teamhub-dev-webhook-secret-change-me';

interface ReceivedRequest {
  event: string;
  signature: string;
  body: string;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitFor<T>(
  fn: () => Promise<T | null>,
  timeoutMs = 4000,
): Promise<NonNullable<T>> {
  const deadline = Date.now() + timeoutMs;
  for (;;) {
    const value = await fn();
    if (value !== null) {
      return value as NonNullable<T>;
    }
    if (Date.now() > deadline) {
      throw new Error('waitFor timed out');
    }
    await sleep(25);
  }
}

/**
 * TeamHub -> CRM outbound webhooks (production spec sections 15-18):
 * signed delivery to a configured destination, delivery logging, bounded
 * retries with recovery, and the anti-echo guarantee that inbound
 * webhook-originated writes never re-emit.
 */
describe('Outbound webhooks', () => {
  let t: TestApp;
  let receiver: http.Server;
  let baseUrl: string;
  const received: ReceivedRequest[] = [];
  let failuresRemaining = 0;

  beforeAll(async () => {
    t = await createTestApp();
    await resetAllTables(t.handle);

    receiver = http.createServer((req, res) => {
      const chunks: Buffer[] = [];
      req.on('data', (chunk) => chunks.push(chunk));
      req.on('end', () => {
        received.push({
          event: String(req.headers['x-teamhub-event'] ?? ''),
          signature: String(req.headers['x-webhook-signature'] ?? ''),
          body: Buffer.concat(chunks).toString('utf8'),
        });
        if (failuresRemaining > 0) {
          failuresRemaining -= 1;
          res.writeHead(500);
          res.end();
        } else {
          res.writeHead(200);
          res.end('ok');
        }
      });
    });
    await new Promise<void>((resolve) => {
      receiver.once('listening', resolve);
      receiver.listen(0, '127.0.0.1');
    });
    const port = (receiver.address() as AddressInfo).port;
    baseUrl = `http://127.0.0.1:${port}/webhooks/teamhub`;

    process.env.OUTBOUND_WEBHOOK_URL = baseUrl;
    process.env.WEBHOOK_MAX_RETRIES = '2';
    process.env.WEBHOOK_RETRY_BACKOFF_MS = '10';
    process.env.WEBHOOK_TIMEOUT_MS = '2000';
    await insertCategory(t.handle.db, { name: 'BM Associates', slug: 'associates' });
    await insertCategory(t.handle.db, { name: 'BM Alumni', slug: 'alumni' });
  });

  afterAll(async () => {
    delete process.env.OUTBOUND_WEBHOOK_URL;
    delete process.env.WEBHOOK_MAX_RETRIES;
    delete process.env.WEBHOOK_RETRY_BACKOFF_MS;
    delete process.env.WEBHOOK_TIMEOUT_MS;
    receiver?.close();
    await t.handle.sqlite.close();
  });

  function latestDelivery() {
    return waitFor(async () => {
      const rows = t.handle.sqlite.prepare(
        'SELECT id, event_type, status, attempts, response_status, error FROM outbound_webhook_deliveries ORDER BY id DESC LIMIT 1',
      ).all();
      const row = (rows as Array<Record<string, unknown>>)[0];
      return row ?? null;
    });
  }

  it('delivers a signed person.created event when an admin creates a person', async () => {
    const before = received.length;
    const res = await request(t.app)
      .post('/api/v1/people')
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({ first_name: 'Outbound', last_name: 'Olive', category: 'associates' })
      .expect(201);
    const personId = res.body.data.id;

    // The initial attempt is asynchronous; wait until it settles.
    const delivery = await waitFor(async () => {
      const rows = t.handle.sqlite.prepare(
        "SELECT id, event_type, status, attempts, response_status, error FROM outbound_webhook_deliveries WHERE event_type='person.created' AND status='delivered' ORDER BY id DESC LIMIT 1",
      ).all();
      const row = (rows as Array<Record<string, unknown>>)[0];
      return row ?? null;
    });
    expect(delivery.event_type).toBe('person.created');
    expect(delivery.attempts).toBe(1);

    const record = received[before]!;
    expect(record.event).toBe('person.created');

    // Signature must verify over the exact raw body with the shared secret.
    const expectedSig = createHmac('sha256', WEBHOOK_SECRET)
      .update(record.body)
      .digest('hex');
    expect(record.signature).toBe(expectedSig);

    const payload = JSON.parse(record.body);
    expect(payload.source).toBe('teamhub');
    expect(payload.data.first_name).toBe('Outbound');
    expect(payload.data.last_name).toBe('Olive');

    // Public-safe payload only: internal sync metadata must not leak.
    expect(payload.data.source_system).toBeUndefined();
    expect(payload.data.external_id).toBeUndefined();
    expect(personId).toBeGreaterThan(0);
  });

  it('emits person.alumni_transitioned when someone transitions to Alumni', async () => {
    const before = received.length;
    const created = await request(t.app)
      .post('/api/v1/people')
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({ first_name: 'Alumni', last_name: 'Emitter', category: 'associates' })
      .expect(201);

    await waitFor(async () => (received.length >= before + 1 ? true : null));

    await request(t.app)
      .post(`/api/v1/people/${created.body.data.id}/complete-engagement`)
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({ completion_date: '2026-10-01' })
      .expect(200);

    await waitFor(async () => {
      const rows = t.handle.sqlite.prepare(
        "SELECT payload FROM outbound_webhook_deliveries WHERE event_type = 'person.alumni_transitioned' ORDER BY id DESC LIMIT 1",
      ).all();
      const rowsAny = rows as Array<{ payload: unknown }>;
      return rowsAny.length > 0 ? rowsAny[0] : null;
    });

    const rows = t.handle.sqlite.prepare(
      "SELECT payload FROM outbound_webhook_deliveries WHERE event_type = 'person.alumni_transitioned' ORDER BY id DESC LIMIT 1",
    ).all();
    const payload = JSON.parse(
      (rows as Array<{ payload: string }>)[0]!.payload,
    ) as { data: Record<string, unknown> };
    expect(payload.data.category).toBe('alumni');
  });

  it('retries bounded times and marks the delivery failed when the destination keeps failing', async () => {
    failuresRemaining = 99; // destination always fails

    await request(t.app)
      .post('/api/v1/people')
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({ first_name: 'Doomed', last_name: 'Delivery' })
      .expect(201);

    // The production retry loop is not running under vitest, so drive the
    // due-delivery sweep manually until retries are exhausted.
    const { createOutboundWebhookService } = await import(
      '../../src/modules/webhooks/outbound.service.js'
    );
    const service = createOutboundWebhookService(t.handle.db);

    const failed = await waitFor(async () => {
      await service.processDueDeliveries();
      const rows = t.handle.sqlite.prepare(
        "SELECT id, status, attempts, error FROM outbound_webhook_deliveries WHERE event_type='person.created' AND status='failed' ORDER BY id DESC LIMIT 1",
      ).all();
      const rowsAny = rows as Array<Record<string, unknown>>;
      return rowsAny.length > 0 ? rowsAny[0] : null;
    });

    // Initial attempt + WEBHOOK_MAX_RETRIES(2) retries.
    expect(failed.attempts).toBe(3);
    expect(String(failed.error)).toContain('responded 500');
    failuresRemaining = 0;
  });

  it('recovers a pending delivery once the destination is healthy again', async () => {
    failuresRemaining = 1; // fail exactly one request

    await request(t.app)
      .post('/api/v1/people')
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({ first_name: 'Retry', last_name: 'Recovery' })
      .expect(201);

    const { createOutboundWebhookService } = await import(
      '../../src/modules/webhooks/outbound.service.js'
    );
    const service = createOutboundWebhookService(t.handle.db);

    const delivered = await waitFor(async () => {
      await service.processDueDeliveries();
      const rows = t.handle.sqlite.prepare(
        "SELECT status, attempts FROM outbound_webhook_deliveries WHERE event_type='person.created' ORDER BY id DESC LIMIT 1",
      ).all();
      const rowsAny = rows as Array<{ status: string; attempts: number }>;
      if (rowsAny.length === 0 || rowsAny[0]!.status !== 'delivered') return null;
      return rowsAny[0]!;
    });
    expect(delivered.attempts).toBe(2);
  });

  it('does not re-emit inbound-webhook-originated writes (no echo loops)', async () => {
    const before = received.length;
    const { createHmac: hmac } = await import('node:crypto');
    const body = JSON.stringify({
      source: 'crm',
      sourceRecordId: 'ECHO-1',
      eventType: 'person.created',
      data: { firstName: 'Echo', lastName: 'Test' },
    });
    await request(t.app)
      .post('/api/v1/webhooks/people')
      .set('Content-Type', 'application/json')
      .set('x-webhook-signature', hmac('sha256', WEBHOOK_SECRET).update(body).digest('hex'))
      .send(body)
      .expect(200);

    await sleep(300);
    expect(received.length).toBe(before);
  });

  it('skips emission entirely when no destination is configured', async () => {
    delete process.env.OUTBOUND_WEBHOOK_URL;
    const beforeRows = t.handle.sqlite.prepare(
      'SELECT COUNT(*) AS n FROM outbound_webhook_deliveries',
    ).all();
    const beforeCount = (beforeRows as Array<{ n: number }>)[0]!.n;

    await request(t.app)
      .post('/api/v1/people')
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({ first_name: 'Quiet', last_name: 'Mode' })
      .expect(201);
    await sleep(150);

    const afterRows = t.handle.sqlite.prepare(
      'SELECT COUNT(*) AS n FROM outbound_webhook_deliveries',
    ).all();
    expect((afterRows as Array<{ n: number }>)[0]!.n).toBe(beforeCount);
    process.env.OUTBOUND_WEBHOOK_URL = baseUrl;
  });
});
