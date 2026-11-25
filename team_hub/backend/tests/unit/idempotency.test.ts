import { describe, expect, it } from 'vitest';
import { createIdempotencyKey } from '../../src/shared/utils/idempotency.js';

describe('createIdempotencyKey', () => {
  it('is deterministic for the same payload', () => {
    const payload = { firstName: 'A', lastName: 'B' };
    const a = createIdempotencyKey('n8n', 'WH-1', payload);
    const b = createIdempotencyKey('n8n', 'WH-1', payload);
    expect(a).toBe(b);
  });

  it('differs when the payload changes', () => {
    const a = createIdempotencyKey('n8n', 'WH-1', { firstName: 'A' });
    const b = createIdempotencyKey('n8n', 'WH-1', { firstName: 'B' });
    expect(a).not.toBe(b);
  });

  it('differs across sources and external ids', () => {
    const a = createIdempotencyKey('n8n', 'WH-1', {});
    const b = createIdempotencyKey('zapier', 'WH-1', {});
    const c = createIdempotencyKey('n8n', 'WH-2', {});
    expect(a).not.toBe(b);
    expect(a).not.toBe(c);
  });

  it('produces a 64-char hex hash', () => {
    const key = createIdempotencyKey('n8n', 'WH-1', {});
    expect(key).toMatch(/^[a-f0-9]{64}$/);
  });
});