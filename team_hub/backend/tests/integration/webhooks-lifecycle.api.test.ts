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
 * Event-typed inbound webhook extensions (production spec sections 10-14):
 * provider event ids, lifecycle events, targeted change events, normalized
 * name resolution, and sourceSystem/sourceRecordId aliases.
 */
describe('Webhook event extensions', () => {
  let t: TestApp;

  beforeAll(async () => {
    t = await createTestApp();
    await resetAllTables(t.handle);
    const web = await insertTeam(t.handle.db, {
      name: 'Web Development',
      slug: 'web-development',
    });
    await insertGroup(t.handle.db, {
      teamId: web.id,
      name: 'Group A',
      slug: 'group-a',
    });
    await insertCategory(t.handle.db, {
      name: 'BM Associates',
      slug: 'associates',
    });
    await insertCategory(t.handle.db, { name: 'BM Alumni', slug: 'alumni' });
  });

  afterAll(async () => {
    await t.handle.sqlite.close();
  });

  it('accepts spec-style sourceSystem/sourceRecordId aliases and honours eventId dedup', async () => {
    const first = await post(t.app, {
      sourceSystem: 'crm',
      sourceRecordId: 'CRM-12345',
      eventId: 'evt_123',
      eventType: 'person.created',
      data: { firstName: 'John', lastName: 'Smith', role: 'Engineer' },
    }).expect(200);
    expect(first.body.data.accepted).toBe(true);
    expect(first.body.data.duplicate).toBe(false);
    expect(first.body.data.person.slug).toBe('john-smith');

    // Same eventId but a DIFFERENT payload still counts as a duplicate.
    const replay = await post(t.app, {
      sourceSystem: 'crm',
      sourceRecordId: 'CRM-12345',
      eventId: 'evt_123',
      eventType: 'person.updated',
      data: { firstName: 'Johnny', lastName: 'Smith', role: 'Changed' },
    }).expect(200);
    expect(replay.body.data.duplicate).toBe(true);
    expect(replay.body.data.person).toBeNull();

    const rows = t.handle.sqlite.prepare(
      "SELECT status FROM webhook_events WHERE external_id = 'CRM-12345'",
    ).all();
    const statuses = (rows as Array<{ status: string }>).map((r) => r.status);
    expect(statuses.filter((s) => s === 'processed')).toHaveLength(1);
  });

  it('person.completed transitions to Alumni preserving former team', async () => {
    await post(t.app, {
      source: 'crm',
      sourceRecordId: 'CRM-200',
      eventType: 'person.created',
      data: {
        firstName: 'Alice',
        lastName: 'Completing',
        teamName: 'Web Development',
        expectedEndDate: '2026-08-31',
      },
    }).expect(200);

    const res = await post(t.app, {
      source: 'crm',
      sourceRecordId: 'CRM-200',
      eventType: 'person.completed',
      data: { completionDate: '2026-09-15' },
    }).expect(200);

    expect(res.body.data.person.category).toBe('alumni');
    expect(res.body.data.person.former_team_slug).toBe('web-development');
    expect(res.body.data.person.completion_date).toBe('2026-09-15');
    expect(res.body.data.person.alumni_since).toBe('2026-09-15');
  });

  it('person.completed with continuesWithBm keeps the member active', async () => {
    await post(t.app, {
      source: 'crm',
      sourceRecordId: 'CRM-300',
      eventType: 'person.created',
      data: { firstName: 'Bob', lastName: 'Continuing', teamSlug: 'web-development' },
    }).expect(200);

    const res = await post(t.app, {
      source: 'crm',
      sourceRecordId: 'CRM-300',
      eventType: 'person.completed',
      data: { continuesWithBm: true, completionDate: '2026-09-30' },
    }).expect(200);

    expect(res.body.data.person.category).toBeNull();
    expect(res.body.data.person.completion_date).toBe('2026-09-30');
    expect(res.body.data.person.alumni_since).toBeNull();
    expect(res.body.data.person.is_active).toBe(true);
  });

  it('targeted completion for an unknown person fails clearly and is logged', async () => {
    const res = await post(t.app, {
      source: 'crm',
      sourceRecordId: 'CRM-DOES-NOT-EXIST',
      eventType: 'person.completed',
      data: {},
    }).expect(404);
    expect(res.body.error.code).toBe('NOT_FOUND');

    const rows = t.handle.sqlite.prepare(
      "SELECT error FROM webhook_events WHERE external_id = 'CRM-DOES-NOT-EXIST' ORDER BY id DESC LIMIT 1",
    ).all();
    expect((rows as Array<{ error: string }>)[0]!.error).toContain(
      'No TeamHub person matches crm/CRM-DOES-NOT-EXIST',
    );
  });

  it('resolves teams by normalized NAME and warns on unknown names', async () => {
    await post(t.app, {
      source: 'hr',
      sourceRecordId: 'HR-1',
      eventType: 'person.created',
      data: { firstName: 'Namey', lastName: 'McTeamface' },
    }).expect(200);

    const res = await post(t.app, {
      source: 'hr',
      sourceRecordId: 'HR-1',
      eventId: 'evt_team_hr1',
      eventType: 'person.team_changed',
      data: { teamName: '   web   DEVELOPMENT ' },
    }).expect(200);
    expect(res.body.data.person.team_slug).toBe('web-development');

    const unknown = await post(t.app, {
      source: 'hr',
      sourceRecordId: 'HR-1',
      eventId: 'evt_team_hr2',
      eventType: 'person.team_changed',
      data: { teamName: 'Nonexistent Team' },
    }).expect(200);
    expect(unknown.body.data.warnings[0]).toContain('Unknown team');
    expect(unknown.body.data.person.team_id).toBeNull();
  });

  it('person.group_changed resolves within the current team and photo updates apply', async () => {
    await post(t.app, {
      source: 'crm',
      sourceRecordId: 'CRM-400',
      eventType: 'person.created',
      data: { firstName: 'Photo', lastName: 'Person', teamSlug: 'web-development' },
    }).expect(200);

    const groupRes = await post(t.app, {
      source: 'crm',
      sourceRecordId: 'CRM-400',
      eventId: 'evt_group_400',
      eventType: 'person.group_changed',
      data: { groupSlug: 'group-a' },
    }).expect(200);
    expect(groupRes.body.data.person.group_slug).toBe('group-a');

    const photoRes = await post(t.app, {
      source: 'crm',
      sourceRecordId: 'CRM-400',
      eventId: 'evt_photo_400',
      eventType: 'person.photo_updated',
      data: { photoUrl: 'https://cdn.example.com/photo.jpg' },
    }).expect(200);
    expect(photoRes.body.data.person.photo_url).toBe('https://cdn.example.com/photo.jpg');
  });

  it('person.deleted soft-deactivates so the public directory hides the record', async () => {
    await post(t.app, {
      source: 'crm',
      sourceRecordId: 'CRM-500',
      eventType: 'person.created',
      data: { firstName: 'Gone', lastName: 'Soon' },
    }).expect(200);

    await post(t.app, {
      source: 'crm',
      sourceRecordId: 'CRM-500',
      eventId: 'evt_delete_500',
      eventType: 'person.deleted',
      data: {},
    }).expect(200);

    const list = await request(t.app).get('/api/v1/people').expect(200);
    expect(
      list.body.data.data.some((p: { slug: string }) => p.slug === 'gone-soon'),
    ).toBe(false);
  });

  it('rejects payloads without firstName', async () => {
    const res = await post(t.app, {
      source: 'crm',
      eventType: 'person.created',
      data: { lastName: 'OnlyLast' },
    }).expect(422);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('records processed events with their provider event type', async () => {
    const rows = t.handle.sqlite.prepare(
      "SELECT event_type FROM webhook_events WHERE source = 'crm' AND status = 'processed'",
    ).all();
    const types = (rows as Array<{ event_type: string }>).map((r) => r.event_type);
    expect(types).toContain('person.completed');
    expect(types).toContain('person.deleted');
  });
});
