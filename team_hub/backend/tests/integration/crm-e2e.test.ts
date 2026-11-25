import { createHmac } from 'node:crypto';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { insertTeam } from '../fixtures/teams.fixture.js';
import { insertGroup } from '../fixtures/groups.fixture.js';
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

function post(app: TestApp['app'], payload: Record<string, unknown>) {
  const body = JSON.stringify(payload);
  return request(app)
    .post('/api/v1/webhooks/people')
    .set('Content-Type', 'application/json')
    .set('x-webhook-signature', sign(body))
    .send(body);
}

/**
 * Independent end-to-end validation of the CRM -> TeamHub pipeline
 * (final verification spec sections 5-8 and 20):
 *
 *   CRM payload -> HMAC validation -> webhook -> identity resolution ->
 *   database upsert -> public API -> person appears publicly.
 *
 * Also proves duplicate safety, cross-source identity separation, and
 * team/group resolution variants. Runs exclusively against
 * bm_teamhub_tests.
 */
describe('CRM -> TeamHub E2E', () => {
  let t: TestApp;

  beforeAll(async () => {
    t = await createTestApp();
    await resetAllTables(t.handle);
    await insertCategory(t.handle.db, { name: 'BM Associates', slug: 'associates' });
    const web = await insertTeam(t.handle.db, {
      name: 'Web Development',
      slug: 'web-development',
    });
    await insertGroup(t.handle.db, {
      teamId: web.id,
      name: 'Group A',
      slug: 'group-a',
    });
  });

  afterAll(async () => {
    await t.handle.sqlite.close();
  });

  async function countPeople(): Promise<number> {
    const res = await request(t.app).get('/api/v1/people').expect(200);
    return res.body.data.total as number;
  }

  it('creates a person from a full CRM payload and exposes them publicly', async () => {
    const res = await post(t.app, {
      sourceSystem: 'crm',
      sourceRecordId: 'CRM-E2E-1',
      eventId: 'e2e-evt-1',
      eventType: 'person.created',
      data: {
        firstName: 'Tsireletso',
        lastName: 'Thatho',
        teamSlug: 'web-development',
        groupSlug: 'group-a',
        categorySlug: 'associates',
        role: 'Full-Stack Developer',
        bio: 'Builds BM digital products.',
        linkedinUrl: 'https://www.linkedin.com/in/tsireletso-thatho',
        photoUrl: 'https://cdn.example.com/photos/tsireletso.jpg',
      },
    }).expect(200);

    expect(res.body.data.accepted).toBe(true);
    expect(res.body.data.duplicate).toBe(false);
    expect(res.body.data.warnings).toEqual([]);
    expect(res.body.data.person.slug).toBe('tsireletso-thatho');
    expect(res.body.data.person.team_slug).toBe('web-development');
    expect(res.body.data.person.group_slug).toBe('group-a');

    // Public API reflects the synchronized record (no frontend/mock edits).
    const bySlug = await request(t.app)
      .get('/api/v1/people/slug/tsireletso-thatho')
      .expect(200);
    expect(bySlug.body.data.first_name).toBe('Tsireletso');
    expect(bySlug.body.data.team_slug).toBe('web-development');
    expect(bySlug.body.data.category).toBe('associates');

    // And through the filtered public listing used by the UI grids.
    const list = await request(t.app)
      .get('/api/v1/people?team=web-development&category=associates')
      .expect(200);
    const slugs = (list.body.data.data as Array<{ slug: string }>).map((p) => p.slug);
    expect(slugs).toContain('tsireletso-thatho');
  });

  it('is idempotent: the exact same event twice creates exactly one person', async () => {
    const before = await countPeople();

    const first = await post(t.app, {
      source: 'crm',
      externalId: 'CRM-E2E-DUP',
      eventId: 'e2e-dup-evt',
      eventType: 'person.created',
      data: { firstName: 'Dup', lastName: 'Check' },
    }).expect(200);
    expect(first.body.data.duplicate).toBe(false);

    // Deterministic, safe response on replay - even with a changed payload.
    const second = await post(t.app, {
      source: 'crm',
      externalId: 'CRM-E2E-DUP',
      eventId: 'e2e-dup-evt',
      eventType: 'person.updated',
      data: { firstName: 'DupChanged', lastName: 'Check' },
    }).expect(200);
    expect(second.body.data.duplicate).toBe(true);
    expect(second.body.data.person).toBeNull();

    // A retry WITHOUT the eventId carries a different content hash, so it
    // processes as an update - which is still safe: the identity upsert
    // guarantees no second person is ever created.
    const third = await post(t.app, {
      source: 'crm',
      externalId: 'CRM-E2E-DUP',
      data: { firstName: 'Dup', lastName: 'Check' },
    }).expect(200);
    expect(third.body.data.duplicate).toBe(false);
    expect(third.body.data.person.id).toBe(first.body.data.person.id);

    expect(await countPeople()).toBe(before + 1);
  });

  it('a different event for the same identity updates the same person', async () => {
    const res = await post(t.app, {
      source: 'crm',
      externalId: 'CRM-E2E-DUP',
      eventId: 'e2e-update-evt',
      eventType: 'person.updated',
      data: { firstName: 'Dup', lastName: 'Check', role: 'Senior Developer' },
    }).expect(200);

    expect(res.body.data.duplicate).toBe(false);
    expect(res.body.data.person.role).toBe('Senior Developer');

    const found = await request(t.app)
      .get('/api/v1/people/slug/dup-check')
      .expect(200);
    expect(found.body.data.first_name).toBe('Dup');
  });

  it('separates identities across source systems without cross-contamination', async () => {
    const before = await countPeople();

    const crm = await post(t.app, {
      source: 'CRM',
      externalId: '123',
      eventType: 'person.created',
      data: { firstName: 'Crm', lastName: 'Owner' },
    }).expect(200);
    const hr = await post(t.app, {
      source: 'HR',
      externalId: '123',
      eventType: 'person.created',
      data: { firstName: 'Hr', lastName: 'Owner' },
    }).expect(200);

    // Two distinct records - one per source system.
    expect(crm.body.data.person.slug).toBe('crm-owner');
    expect(hr.body.data.person.slug).toBe('hr-owner');
    expect(crm.body.data.person.id).not.toBe(hr.body.data.person.id);

    // Repeating CRM+123 updates the SAME CRM record; no new rows appear.
    const again = await post(t.app, {
      source: 'CRM',
      externalId: '123',
      eventId: 'cross-src-repeat',
      eventType: 'person.updated',
      data: { firstName: 'Crm', lastName: 'Owner', role: 'Updated Role' },
    }).expect(200);
    expect(again.body.data.person.id).toBe(crm.body.data.person.id);

    const hrAgain = await request(t.app)
      .get('/api/v1/people/slug/hr-owner')
      .expect(200);
    expect(hrAgain.body.data.role).not.toBe('Updated Role');

    expect(await countPeople()).toBe(before + 2);
  });

  it('resolves teams by exact slug, name casing, and extra whitespace', async () => {
    const byName = await post(t.app, {
      source: 'hr',
      externalId: 'RES-NAME-1',
      eventId: 'res-name-1',
      eventType: 'person.created',
      data: {
        firstName: 'Resolver',
        lastName: 'ByName',
        teamName: 'WEB   development',
      },
    }).expect(200);

    expect(byName.body.data.warnings).toEqual([]);
    expect(byName.body.data.person.team_slug).toBe('web-development');
  });

  it('warns on unknown teams instead of creating duplicates', async () => {
    const res = await post(t.app, {
      source: 'hr',
      externalId: 'RES-NAME-2',
      eventId: 'res-name-2',
      eventType: 'person.created',
      data: { firstName: 'Ghost', lastName: 'Team', teamName: 'Nonexistent Team' },
    }).expect(200);

    expect(res.body.data.warnings[0]).toContain('Unknown team');
    expect(res.body.data.person.team_id).toBeNull();
  });

  it('scopes group name matching to the current team and warns on unknown groups', async () => {
    await post(t.app, {
      source: 'crm',
      externalId: 'RES-GRP-1',
      eventType: 'person.created',
      data: { firstName: 'Groupy', lastName: 'Person', teamSlug: 'web-development' },
    }).expect(200);

    const resolved = await post(t.app, {
      source: 'crm',
      externalId: 'RES-GRP-1',
      eventId: 'res-grp-1',
      eventType: 'person.group_changed',
      data: { groupName: 'group a' },
    }).expect(200);
    expect(resolved.body.data.warnings).toEqual([]);
    expect(resolved.body.data.person.group_slug).toBe('group-a');

    const unknown = await post(t.app, {
      source: 'crm',
      externalId: 'RES-GRP-1',
      eventId: 'res-grp-2',
      eventType: 'person.group_changed',
      data: { groupName: 'Group Zeta' },
    }).expect(200);
    expect(unknown.body.data.warnings[0]).toContain('Unknown group');
    expect(unknown.body.data.person.group_id).toBeNull();
  });
});
