import { createHmac } from 'node:crypto';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  createTestApp,
  resetAllTables,
  type TestApp,
} from '../helpers/test-app.js';

const ADMIN_KEY =
  process.env.ADMIN_API_KEY ?? 'bm-teamhub-dev-admin-key-change-me';
const WEBHOOK_SECRET =
  process.env.WEBHOOK_SECRET ?? 'bm-teamhub-dev-webhook-secret-change-me';

/**
 * Authorization matrix (production spec section 21):
 *   PUBLIC READ  - anonymous GET on directory resources
 *   ADMIN WRITE  - admin key required for people mutations
 *   INTEGRATION  - HMAC-signed webhook writes only; the webhook secret is
 *                  NOT an admin credential and must never grant API access
 */
describe('Authorization matrix', () => {
  let t: TestApp;

  beforeAll(async () => {
    t = await createTestApp();
    await resetAllTables(t.handle);
    await insertPersonViaApi('Seed', 'Member');
  });

  afterAll(async () => {
    await t.handle.sqlite.close();
  });

  async function insertPersonViaApi(first: string, last: string) {
    return request(t.app)
      .post('/api/v1/people')
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({ first_name: first, last_name: last })
      .expect(201);
  }

  it('allows anonymous public reads', async () => {
    await request(t.app).get('/api/v1/teams').expect(200);
    await request(t.app).get('/api/v1/people').expect(200);
    await request(t.app).get('/api/v1/alumni').expect(200);
  });

  it('rejects anonymous person mutations', async () => {
    await request(t.app)
      .post('/api/v1/people')
      .send({ first_name: 'Anon' })
      .expect(401);
    await request(t.app).patch('/api/v1/people/1').send({ role: 'x' }).expect(401);
    await request(t.app).delete('/api/v1/people/1').expect(401);
    await request(t.app)
      .post('/api/v1/people/1/complete-engagement')
      .send({})
      .expect(401);
  });

  it('rejects the webhook secret as an admin credential (no privilege mixing)', async () => {
    const res = await request(t.app)
      .post('/api/v1/people')
      .set('Authorization', `Bearer ${WEBHOOK_SECRET}`)
      .send({ first_name: 'Sneaky', last_name: 'Integration' })
      .expect(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('accepts signed integration writes but rejects unsigned ones', async () => {
    const body = JSON.stringify({
      source: 'crm',
      sourceRecordId: 'MATRIX-1',
      eventType: 'person.created',
      data: { firstName: 'Signed', lastName: 'Integration' },
    });
    await request(t.app)
      .post('/api/v1/webhooks/people')
      .set('Content-Type', 'application/json')
      .send(body)
      .expect(401);

    const ok = await request(t.app)
      .post('/api/v1/webhooks/people')
      .set('Content-Type', 'application/json')
      .set(
        'x-webhook-signature',
        createHmac('sha256', WEBHOOK_SECRET).update(body).digest('hex'),
      )
      .send(body)
      .expect(200);
    expect(ok.body.data.accepted).toBe(true);
  });

  it('keeps administrative audit data behind authentication', async () => {
    await request(t.app).get('/api/v1/admin/audit-logs').expect(401);
  });
});
