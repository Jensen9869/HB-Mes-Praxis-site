import request from 'supertest';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { people } from '../../src/database/schema/index.js';
import { insertTeam } from '../fixtures/teams.fixture.js';
import { insertCategory } from '../fixtures/people.fixture.js';
import { createTestApp, resetAllTables, type TestApp } from '../helpers/test-app.js';
import { createPeopleRepository } from '../../src/modules/people/people.repository.js';

const ADMIN_KEY = process.env.ADMIN_API_KEY ?? 'bm-teamhub-dev-admin-key-change-me';

describe('Admin lifecycle dates — start_date & expected_end_date', () => {
  let t: TestApp;

  beforeAll(async () => {
    t = await createTestApp();
    await resetAllTables(t.handle);
  });

  afterAll(async () => {
    await t.handle.sqlite.close();
  });

  // CREATE
  it('admin can create a person with start_date', async () => {
    const res = await request(t.app)
      .post('/api/v1/people')
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({ first_name: 'Start', last_name: 'Only', start_date: '2026-08-25' })
      .expect(201);
    expect(res.body.data.slug).toBe('start-only');
    const rows = await t.handle.db.select().from(people).where(eq(people.id, res.body.data.id)).limit(1);
    expect(rows[0]!.startDate?.slice(0, 10)).toBe('2026-08-25');
    expect(rows[0]!.expectedEndDate).toBeNull();
  });

  it('admin can create a person with expected_end_date', async () => {
    const res = await request(t.app)
      .post('/api/v1/people')
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({ first_name: 'End', last_name: 'Only', expected_end_date: '2026-10-25' })
      .expect(201);
    const rows = await t.handle.db.select().from(people).where(eq(people.id, res.body.data.id)).limit(1);
    expect(rows[0]!.expectedEndDate?.slice(0, 10)).toBe('2026-10-25');
    expect(rows[0]!.startDate).toBeNull();
  });

  it('admin can create a person with both dates', async () => {
    const res = await request(t.app)
      .post('/api/v1/people')
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({
        first_name: 'Both',
        last_name: 'Dates',
        start_date: '2026-08-25',
        expected_end_date: '2026-10-25',
      })
      .expect(201);
    const rows = await t.handle.db.select().from(people).where(eq(people.id, res.body.data.id)).limit(1);
    expect(rows[0]!.startDate?.slice(0, 10)).toBe('2026-08-25');
    expect(rows[0]!.expectedEndDate?.slice(0, 10)).toBe('2026-10-25');
  });

  it('both dates survive read-back via DB and are not exposed publicly', async () => {
    const res = await request(t.app)
      .post('/api/v1/people')
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({
        first_name: 'Readback',
        last_name: 'Check',
        start_date: '2026-08-25',
        expected_end_date: '2026-11-15',
      })
      .expect(201);
    // Public GET must NOT expose internal lifecycle dates
    const pub = await request(t.app).get(`/api/v1/people/slug/readback-check`).expect(200);
    expect(pub.body.data.start_date).toBeUndefined();
    expect(pub.body.data.expected_end_date).toBeUndefined();
    // DB has them
    const rows = await t.handle.db.select().from(people).where(eq(people.id, res.body.data.id)).limit(1);
    expect(rows[0]!.startDate?.slice(0, 10)).toBe('2026-08-25');
    expect(rows[0]!.expectedEndDate?.slice(0, 10)).toBe('2026-11-15');
  });

  it('omitting dates stores NULL', async () => {
    const res = await request(t.app)
      .post('/api/v1/people')
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({ first_name: 'Omit', last_name: 'Dates' })
      .expect(201);
    const rows = await t.handle.db.select().from(people).where(eq(people.id, res.body.data.id)).limit(1);
    expect(rows[0]!.startDate).toBeNull();
    expect(rows[0]!.expectedEndDate).toBeNull();
  });

  it('empty string for dates is treated as NULL (no 422)', async () => {
    const res = await request(t.app)
      .post('/api/v1/people')
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({ first_name: 'Empty', last_name: 'Strings', start_date: '', expected_end_date: '' })
      .expect(201);
    const rows = await t.handle.db.select().from(people).where(eq(people.id, res.body.data.id)).limit(1);
    expect(rows[0]!.startDate).toBeNull();
    expect(rows[0]!.expectedEndDate).toBeNull();
  });

  it('invalid date format is rejected with 422', async () => {
    const res = await request(t.app)
      .post('/api/v1/people')
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({ first_name: 'Bad', last_name: 'Date', start_date: '2026/08/25' })
      .expect(422);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('expected_end_date earlier than start_date is rejected with 422', async () => {
    const res = await request(t.app)
      .post('/api/v1/people')
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({
        first_name: 'Cross',
        last_name: 'Fail',
        start_date: '2026-10-25',
        expected_end_date: '2026-08-25',
      })
      .expect(422);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(JSON.stringify(res.body.error.details)).toContain('expected_end_date');
  });

  // UPDATE
  it('admin can update start_date', async () => {
    const created = await request(t.app)
      .post('/api/v1/people')
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({ first_name: 'Upd', last_name: 'Start' })
      .expect(201);
    const patched = await request(t.app)
      .patch(`/api/v1/people/${created.body.data.id}`)
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({ start_date: '2026-09-01' })
      .expect(200);
    // PATCH response is public-safe, but DB should have new date
    const rows = await t.handle.db.select().from(people).where(eq(people.id, created.body.data.id)).limit(1);
    expect(rows[0]!.startDate?.slice(0, 10)).toBe('2026-09-01');
  });

  it('admin can update expected_end_date', async () => {
    const created = await request(t.app)
      .post('/api/v1/people')
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({ first_name: 'Upd', last_name: 'Expected' })
      .expect(201);
    await request(t.app)
      .patch(`/api/v1/people/${created.body.data.id}`)
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({ expected_end_date: '2026-12-31' })
      .expect(200);
    const rows = await t.handle.db.select().from(people).where(eq(people.id, created.body.data.id)).limit(1);
    expect(rows[0]!.expectedEndDate?.slice(0, 10)).toBe('2026-12-31');
  });

  it('admin can update both dates', async () => {
    const created = await request(t.app)
      .post('/api/v1/people')
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({ first_name: 'Upd', last_name: 'Both2' })
      .expect(201);
    await request(t.app)
      .patch(`/api/v1/people/${created.body.data.id}`)
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({ start_date: '2026-08-25', expected_end_date: '2026-11-15' })
      .expect(200);
    const rows = await t.handle.db.select().from(people).where(eq(people.id, created.body.data.id)).limit(1);
    expect(rows[0]!.startDate?.slice(0, 10)).toBe('2026-08-25');
    expect(rows[0]!.expectedEndDate?.slice(0, 10)).toBe('2026-11-15');
  });

  it('admin can clear start_date via null', async () => {
    const created = await request(t.app)
      .post('/api/v1/people')
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({ first_name: 'Clear', last_name: 'Start', start_date: '2026-08-25' })
      .expect(201);
    await request(t.app)
      .patch(`/api/v1/people/${created.body.data.id}`)
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({ start_date: null })
      .expect(200);
    const rows = await t.handle.db.select().from(people).where(eq(people.id, created.body.data.id)).limit(1);
    expect(rows[0]!.startDate).toBeNull();
  });

  it('admin can clear expected_end_date via empty string (no 422)', async () => {
    const created = await request(t.app)
      .post('/api/v1/people')
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({ first_name: 'Clear', last_name: 'Expected2', expected_end_date: '2026-10-25' })
      .expect(201);
    await request(t.app)
      .patch(`/api/v1/people/${created.body.data.id}`)
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({ expected_end_date: '' })
      .expect(200);
    const rows = await t.handle.db.select().from(people).where(eq(people.id, created.body.data.id)).limit(1);
    expect(rows[0]!.expectedEndDate).toBeNull();
  });

  it('editing unrelated fields does not erase lifecycle dates', async () => {
    const created = await request(t.app)
      .post('/api/v1/people')
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({
        first_name: 'Unrelated',
        last_name: 'Keep',
        start_date: '2026-08-25',
        expected_end_date: '2026-10-25',
      })
      .expect(201);
    await request(t.app)
      .patch(`/api/v1/people/${created.body.data.id}`)
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({ role: 'Updated Role' })
      .expect(200);
    const rows = await t.handle.db.select().from(people).where(eq(people.id, created.body.data.id)).limit(1);
    expect(rows[0]!.startDate?.slice(0, 10)).toBe('2026-08-25');
    expect(rows[0]!.expectedEndDate?.slice(0, 10)).toBe('2026-10-25');
    expect(rows[0]!.role).toBe('Updated Role');
  });

  // LIFECYCLE INTEGRATION
  it('future expected_end_date is not candidate for scheduler', async () => {
    await insertCategory(t.handle.db, { name: 'BM Associates', slug: 'associates' });
    const future = await request(t.app)
      .post('/api/v1/people')
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({
        first_name: 'Future',
        last_name: 'NotYet',
        expected_end_date: '2099-12-31',
      })
      .expect(201);
    const repo = createPeopleRepository(t.handle.db);
    const candidates = await repo.findAlumniTransitionCandidates('2026-08-25T00:00:00.000Z');
    const found = candidates.find((p) => p.id === future.body.data.id);
    expect(found).toBeUndefined();
  });

  it('passed expected_end_date becomes candidate for scheduler', async () => {
    const past = await request(t.app)
      .post('/api/v1/people')
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({
        first_name: 'Past',
        last_name: 'Eligible',
        start_date: '2026-08-01',
        expected_end_date: '2026-08-20',
      })
      .expect(201);
    const repo = createPeopleRepository(t.handle.db);
    const candidates = await repo.findAlumniTransitionCandidates('2026-08-25T00:00:00.000Z');
    const found = candidates.find((p) => p.id === past.body.data.id);
    expect(found).toBeDefined();
  });

  it('clearing expected_end_date removes scheduler eligibility', async () => {
    const person = await request(t.app)
      .post('/api/v1/people')
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({ first_name: 'ClearElig', last_name: 'Test', expected_end_date: '2026-08-20' })
      .expect(201);
    // Clear
    await request(t.app)
      .patch(`/api/v1/people/${person.body.data.id}`)
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({ expected_end_date: null })
      .expect(200);
    const repo = createPeopleRepository(t.handle.db);
    const candidates = await repo.findAlumniTransitionCandidates('2026-08-25T00:00:00.000Z');
    const found = candidates.find((p) => p.id === person.body.data.id);
    expect(found).toBeUndefined();
  });

  // PRIVACY
  it('public GET does not expose start_date / expected_end_date', async () => {
    const created = await request(t.app)
      .post('/api/v1/people')
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({ first_name: 'Privacy', last_name: 'Check', start_date: '2026-08-25', expected_end_date: '2026-10-25' })
      .expect(201);
    const pub = await request(t.app).get(`/api/v1/people/slug/privacy-check`).expect(200);
    expect(pub.body.data.start_date).toBeUndefined();
    expect(pub.body.data.expected_end_date).toBeUndefined();
    expect(pub.body.data.startDate).toBeUndefined();
  });

  it('public alumni list does not expose internal lifecycle dates', async () => {
    const alumniRes = await request(t.app).get('/api/v1/alumni').expect(200);
    const flat = [...alumniRes.body.data.teams.flatMap((g: any) => g.members), ...alumniRes.body.data.unassigned];
    for (const m of flat) {
      expect(m.start_date).toBeUndefined();
      expect(m.expected_end_date).toBeUndefined();
    }
  });

  // CRM REGRESSION
  it('CRM webhook handling with lifecycle dates still works', async () => {
    const webhookSecret = process.env.WEBHOOK_SECRET ?? 'bm-teamhub-dev-webhook-secret-change-me';
    const { createHmac } = await import('node:crypto');
    const payload = {
      source: 'crm',
      externalId: 'CRM-LC-001',
      eventType: 'person.created',
      data: {
        firstName: 'Webhook',
        lastName: 'Lifecycle',
        startDate: '2026-08-25',
        expectedEndDate: '2026-10-25',
      },
    };
    const body = JSON.stringify(payload);
    const sig = createHmac('sha256', webhookSecret).update(body).digest('hex');
    const res = await request(t.app)
      .post('/api/v1/webhooks/people')
      .set('x-webhook-signature', sig)
      .set('Content-Type', 'application/json')
      .send(payload)
      .expect(200);
    expect(res.body.data.accepted).toBe(true);
    const rows = await t.handle.db.select().from(people).where(eq(people.slug, 'webhook-lifecycle')).limit(1);
    // webhook uses slug derived from name
    const found = rows[0] ?? (await t.handle.db.select().from(people).where(eq(people.externalId, 'CRM-LC-001')).limit(1))[0];
    expect(found).toBeDefined();
    expect(found!.startDate?.slice(0, 10)).toBe('2026-08-25');
    expect(found!.expectedEndDate?.slice(0, 10)).toBe('2026-10-25');
  });
});
