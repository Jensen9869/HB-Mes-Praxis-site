import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { insertTeam } from '../fixtures/teams.fixture.js';
import { insertGroup } from '../fixtures/groups.fixture.js';
import { insertCategory, insertPerson } from '../fixtures/people.fixture.js';
import {
  createTestApp,
  resetAllTables,
  type TestApp,
} from '../helpers/test-app.js';

const ADMIN_KEY =
  process.env.ADMIN_API_KEY ?? 'bm-teamhub-dev-admin-key-change-me';

/**
 * Member lifecycle (production spec sections 6-8): engagement completion,
 * the automatic Alumni transition, the continuation exception, history
 * preservation, and idempotency.
 */
describe('Member lifecycle API', () => {
  let t: TestApp;

  beforeAll(async () => {
    t = await createTestApp();
    await resetAllTables(t.handle);
  });

  afterAll(async () => {
    await t.handle.sqlite.close();
  });

  it('POST /:id/complete-engagement requires authentication', async () => {
    const res = await request(t.app)
      .post('/api/v1/people/1/complete-engagement')
      .send({})
      .expect(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('transitions an active member to Alumni preserving former team/group', async () => {
    const team = await insertTeam(t.handle.db, {
      name: 'Web Development',
      slug: 'web-development',
    });
    const group = await insertGroup(t.handle.db, {
      teamId: team.id,
      name: 'Group A',
      slug: 'group-a',
    });
    await insertCategory(t.handle.db, { name: 'BM Associates', slug: 'associates' });
    await insertCategory(t.handle.db, { name: 'BM Alumni', slug: 'alumni' });
    const person = await insertPerson(t.handle.db, {
      firstName: 'John',
      lastName: 'Smith',
      slug: 'john-smith',
      teamId: team.id,
      groupId: group.id,
    });

    const res = await request(t.app)
      .post(`/api/v1/people/${person.id}/complete-engagement`)
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({ completion_date: '2026-10-02' })
      .expect(200);

    expect(res.body.data.category).toBe('alumni');
    expect(res.body.data.team_id).toBeNull();
    expect(res.body.data.group_id).toBeNull();
    expect(res.body.data.former_team_id).toBe(team.id);
    expect(res.body.data.former_team_name).toBe('Web Development');
    expect(res.body.data.former_team_slug).toBe('web-development');
    expect(res.body.data.former_group_name).toBe('Group A');
    expect(res.body.data.completion_date).toBe('2026-10-02');
    expect(res.body.data.alumni_since).toBe('2026-10-02');
  });

  it('is idempotent: repeating the transition changes nothing', async () => {
    const before = await request(t.app)
      .get('/api/v1/people/slug/john-smith')
      .expect(200);

    const res = await request(t.app)
      .post(`/api/v1/people/${before.body.data.id}/complete-engagement`)
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({ completion_date: '2026-10-02' })
      .expect(200);

    expect(res.body.data.updated_at).toBe(before.body.data.updated_at);
    expect(res.body.data.alumni_since).toBe('2026-10-02');
    expect(res.body.data.category).toBe('alumni');
  });

  it('keeps continuing members active and only records the completion date', async () => {
    const team = await insertTeam(t.handle.db, {
      name: 'Connect CRM',
      slug: 'connect-crm',
    });
    const category = await insertCategory(t.handle.db, {
      name: 'BM Employees',
      slug: 'employees',
    });
    const person = await insertPerson(t.handle.db, {
      firstName: 'Jane',
      lastName: 'Continuing',
      slug: 'jane-continuing',
      teamId: team.id,
      categoryId: category.id,
    });

    const res = await request(t.app)
      .post(`/api/v1/people/${person.id}/complete-engagement`)
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({ continues_with_bm: true, completion_date: '2026-09-30' })
      .expect(200);

    expect(res.body.data.category).toBe('employees');
    expect(res.body.data.team_id).toBe(team.id);
    expect(res.body.data.completion_date).toBe('2026-09-30');
    expect(res.body.data.alumni_since).toBeNull();
    expect(res.body.data.is_active).toBe(true);
  });

  it('returns 404 for an unknown person', async () => {
    const res = await request(t.app)
      .post('/api/v1/people/99999/complete-engagement')
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({})
      .expect(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  it('rejects a malformed completion date', async () => {
    const person = await insertPerson(t.handle.db, {
      firstName: 'Bad',
      lastName: 'Date',
      slug: 'bad-date',
    });
    const res = await request(t.app)
      .post(`/api/v1/people/${person.id}/complete-engagement`)
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({ completion_date: 'not-a-date' })
      .expect(422);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('public directory reflects the transition without exposing internal ids', async () => {
    const alumni = await request(t.app)
      .get('/api/v1/people?category=alumni')
      .expect(200);
    const john = alumni.body.data.data.find(
      (p: { slug: string }) => p.slug === 'john-smith',
    );
    expect(john).toBeDefined();
    expect(john.former_team_slug).toBe('web-development');

    const webdev = await request(t.app)
      .get('/api/v1/people?team=web-development')
      .expect(200);
    expect(
      webdev.body.data.data.some((p: { slug: string }) => p.slug === 'john-smith'),
    ).toBe(false);

    expect(john.source_system).toBeUndefined();
    expect(john.external_id).toBeUndefined();
    expect(john.last_synced_at).toBeUndefined();
  });
});
