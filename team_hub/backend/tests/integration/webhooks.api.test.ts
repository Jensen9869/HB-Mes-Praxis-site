import { createHmac } from 'node:crypto';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { insertTeam } from '../fixtures/teams.fixture.js';
import { insertCategory } from '../fixtures/people.fixture.js';
import {
  createTestApp,
  resetAllTables,
  type TestApp,
} from '../helpers/test-app.js';

const WEBHOOK_SECRET =
  process.env.WEBHOOK_SECRET ?? 'bm-teamhub-dev-webhook-secret-change-me';

function sign(body: string): string {
  return createHmac('sha256', WEBHOOK_SECRET).update(body).digest('hex');
}

describe('Webhooks API', () => {
  let t: TestApp;

  beforeAll(async () => {
    t = await createTestApp();
    await resetAllTables(t.handle);
    await insertTeam(t.handle.db, { name: 'Web Dev', slug: 'web-dev' });
    await insertCategory(t.handle.db, {
      name: 'BM Associates',
      slug: 'bm-associates',
    });
  });

  afterAll(async () => {
    await t.handle.sqlite.close();
  });

  it('POST /api/v1/webhooks/people rejects a missing signature', async () => {
    const res = await request(t.app)
      .post('/api/v1/webhooks/people')
      .send({ source: 'n8n', data: { firstName: 'X', lastName: 'Y' } })
      .expect(401);
    expect(res.body.error.code).toBe('WEBHOOK_SIGNATURE_INVALID');
  });

  it('POST /api/v1/webhooks/people rejects an invalid signature', async () => {
    const body = JSON.stringify({
      source: 'n8n',
      data: { firstName: 'X', lastName: 'Y' },
    });
    const res = await request(t.app)
      .post('/api/v1/webhooks/people')
      .set('Content-Type', 'application/json')
      .set('x-webhook-signature', 'deadbeef')
      .send(body)
      .expect(401);
    expect(res.body.error.code).toBe('WEBHOOK_SIGNATURE_INVALID');
  });

  it('POST /api/v1/webhooks/people creates a person from a valid payload', async () => {
    const body = JSON.stringify({
      source: 'n8n',
      eventType: 'person.upserted',
      externalId: 'WH-1',
      data: {
        firstName: 'Webhook',
        lastName: 'Person',
        teamSlug: 'web-dev',
        categorySlug: 'bm-associates',
        role: 'Automation Lead',
      },
    });
    const res = await request(t.app)
      .post('/api/v1/webhooks/people')
      .set('Content-Type', 'application/json')
      .set('x-webhook-signature', sign(body))
      .send(body)
      .expect(200);
    expect(res.body.data.accepted).toBe(true);
    expect(res.body.data.duplicate).toBe(false);
    expect(res.body.data.person.team_slug).toBe('web-dev');
    expect(res.body.data.person.category).toBe('bm-associates');
  });

  it('POST /api/v1/webhooks/people is idempotent for repeated payloads', async () => {
    const body = JSON.stringify({
      source: 'n8n',
      eventType: 'person.upserted',
      externalId: 'WH-1',
      data: {
        firstName: 'Webhook',
        lastName: 'Person',
        teamSlug: 'web-dev',
        categorySlug: 'bm-associates',
        role: 'Automation Lead',
      },
    });
    const res = await request(t.app)
      .post('/api/v1/webhooks/people')
      .set('Content-Type', 'application/json')
      .set('x-webhook-signature', sign(body))
      .send(body)
      .expect(200);
    expect(res.body.data.duplicate).toBe(true);
    expect(res.body.data.person).toBeNull();
  });

  it('POST /api/v1/webhooks/people updates an existing external person', async () => {
    const createBody = JSON.stringify({
      source: 'zapier',
      eventType: 'person.upserted',
      externalId: 'WH-2',
      data: { firstName: 'Update', lastName: 'Target' },
    });
    const created = await request(t.app)
      .post('/api/v1/webhooks/people')
      .set('Content-Type', 'application/json')
      .set('x-webhook-signature', sign(createBody))
      .send(createBody)
      .expect(200);

    const updateBody = JSON.stringify({
      source: 'zapier',
      eventType: 'person.upserted',
      externalId: 'WH-2',
      data: { firstName: 'Update', lastName: 'Target', role: 'Promoted' },
    });
    const updated = await request(t.app)
      .post('/api/v1/webhooks/people')
      .set('Content-Type', 'application/json')
      .set('x-webhook-signature', sign(updateBody))
      .send(updateBody)
      .expect(200);
    expect(updated.body.data.person.id).toBe(created.body.data.person.id);
    expect(updated.body.data.person.role).toBe('Promoted');
  });

  it('POST /api/v1/webhooks/people validates the payload', async () => {
    const body = JSON.stringify({
      source: 'n8n',
      data: { lastName: 'MissingFirstName' },
    });
    const res = await request(t.app)
      .post('/api/v1/webhooks/people')
      .set('Content-Type', 'application/json')
      .set('x-webhook-signature', sign(body))
      .send(body)
      .expect(422);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});