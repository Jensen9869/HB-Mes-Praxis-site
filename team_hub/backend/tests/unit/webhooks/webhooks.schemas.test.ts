import { describe, expect, it } from 'vitest';
import { createIdempotencyKey } from '../../../src/shared/utils/idempotency.js';
import { webhookPersonSchema } from '../../../src/modules/webhooks/webhooks.schemas.js';

describe('webhooks schemas', () => {
  it('accepts a valid normalized payload', () => {
    const parsed = webhookPersonSchema.safeParse({
      source: 'n8n',
      data: { firstName: 'Rohan', lastName: 'Marsh' },
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.eventType).toBe('person.upserted');
      expect(parsed.data.source).toBe('n8n');
      expect(parsed.data.externalId).toBeUndefined();
    }
  });

  it('accepts an optional externalId and eventType', () => {
    const parsed = webhookPersonSchema.safeParse({
      source: 'zapier',
      eventType: 'person.created',
      externalId: 'EXT-1',
      data: { firstName: 'Tieia', teamSlug: 'web-development' },
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.externalId).toBe('EXT-1');
      expect(parsed.data.data.teamSlug).toBe('web-development');
    }
  });

  it('rejects a payload without a source', () => {
    expect(webhookPersonSchema.safeParse({ data: { firstName: 'A' } }).success).toBe(
      false,
    );
  });

  it('rejects a payload without a firstName in data', () => {
    expect(
      webhookPersonSchema.safeParse({ source: 'n8n', data: { lastName: 'X' } })
        .success,
    ).toBe(false);
  });

  it('rejects an unknown eventType', () => {
    expect(
      webhookPersonSchema.safeParse({
        source: 'n8n',
        // person.deleted is a supported event; use a genuinely unknown type.
        eventType: 'person.teleported',
        data: { firstName: 'A' },
      }).success,
    ).toBe(false);
  });

  it('rejects invalid URLs in data', () => {
    expect(
      webhookPersonSchema.safeParse({
        source: 'n8n',
        data: { firstName: 'A', photoUrl: 'not-a-url' },
      }).success,
    ).toBe(false);
  });
});

describe('webhooks idempotency', () => {
  it('produces distinct keys for distinct payloads', () => {
    const a = createIdempotencyKey('n8n', 'WH-1', { firstName: 'A' });
    const b = createIdempotencyKey('n8n', 'WH-1', { firstName: 'B' });
    expect(a).not.toBe(b);
  });

  it('produces the same key for an identical retry', () => {
    const payload = { firstName: 'Rohan', lastName: 'Marsh' };
    const a = createIdempotencyKey('zapier', 'WH-9', payload);
    const b = createIdempotencyKey('zapier', 'WH-9', payload);
    expect(a).toBe(b);
  });

  it('distinguishes sources and external ids', () => {
    const base = { firstName: 'A' };
    expect(createIdempotencyKey('n8n', 'WH-1', base)).not.toBe(
      createIdempotencyKey('zapier', 'WH-1', base),
    );
    expect(createIdempotencyKey('n8n', 'WH-1', base)).not.toBe(
      createIdempotencyKey('n8n', 'WH-2', base),
    );
  });
});