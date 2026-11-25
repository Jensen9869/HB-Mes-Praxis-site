import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { insertTeam } from '../fixtures/teams.fixture.js';
import { insertGroup } from '../fixtures/groups.fixture.js';
import { insertPerson } from '../fixtures/people.fixture.js';
import {
  createTestApp,
  resetAllTables,
  type TestApp,
} from '../helpers/test-app.js';

const ADMIN_KEY =
  process.env.ADMIN_API_KEY ?? 'bm-teamhub-dev-admin-key-change-me';

describe('Groups API', () => {
  let t: TestApp;

  beforeAll(async () => {
    t = await createTestApp();
    await resetAllTables(t.handle);
  });

  afterAll(async () => {
    await t.handle.sqlite.close();
  });

  it('GET /api/v1/groups lists groups with team context', async () => {
    const team = await insertTeam(t.handle.db, {
      name: 'Web Dev',
      slug: 'web-dev',
    });
    const group = await insertGroup(t.handle.db, {
      teamId: team.id,
      name: 'Group A',
      slug: 'web-dev-group-a',
    });

    const res = await request(t.app).get('/api/v1/groups').expect(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0]).toMatchObject({
      id: group.id,
      name: 'Group A',
      team_id: team.id,
      team: { id: team.id, name: 'Web Dev', slug: 'web-dev' },
      member_count: 0,
    });
  });

  it('GET /api/v1/groups?team_id= filters by team', async () => {
    const teamA = await insertTeam(t.handle.db, { name: 'A', slug: 'team-a' });
    const teamB = await insertTeam(t.handle.db, { name: 'B', slug: 'team-b' });
    await insertGroup(t.handle.db, {
      teamId: teamA.id,
      name: 'A1',
      slug: 'team-a-group',
    });
    await insertGroup(t.handle.db, {
      teamId: teamB.id,
      name: 'B1',
      slug: 'team-b-group',
    });

    const res = await request(t.app)
      .get(`/api/v1/groups?team_id=${teamA.id}`)
      .expect(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].slug).toBe('team-a-group');
  });

  it('GET /api/v1/groups?team= filters by team slug', async () => {
    const team = await insertTeam(t.handle.db, { name: 'A', slug: 'team-a2' });
    await insertGroup(t.handle.db, {
      teamId: team.id,
      name: 'A2',
      slug: 'team-a2-group',
    });

    const res = await request(t.app)
      .get('/api/v1/groups?team=team-a2')
      .expect(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].slug).toBe('team-a2-group');
  });

  it('GET /api/v1/groups/:id returns group with members', async () => {
    const team = await insertTeam(t.handle.db, { name: 'Web', slug: 'web' });
    const group = await insertGroup(t.handle.db, {
      teamId: team.id,
      name: 'Group B',
      slug: 'web-group-b',
    });
    await insertPerson(t.handle.db, {
      firstName: 'Tsireletso',
      lastName: 'Thatho',
      slug: 'tsireletso-thatho',
      teamId: team.id,
      groupId: group.id,
    });

    const res = await request(t.app).get(`/api/v1/groups/${group.id}`).expect(200);
    expect(res.body.data.members).toHaveLength(1);
    expect(res.body.data.members[0].slug).toBe('tsireletso-thatho');
  });

  it('GET /api/v1/groups/:idOrSlug resolves a group by slug', async () => {
    const team = await insertTeam(t.handle.db, { name: 'Web', slug: 'web-c' });
    const group = await insertGroup(t.handle.db, {
      teamId: team.id,
      name: 'Group C',
      slug: 'web-group-c',
    });
    const res = await request(t.app)
      .get(`/api/v1/groups/${group.slug}`)
      .expect(200);
    expect(res.body.data.id).toBe(group.id);
  });

  it('POST /api/v1/groups requires authentication', async () => {
    const res = await request(t.app)
      .post('/api/v1/groups')
      .send({ team_id: 1, name: 'X' })
      .expect(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('POST /api/v1/groups creates a group under a team', async () => {
    const team = await insertTeam(t.handle.db, { name: 'Ether', slug: 'ether' });
    const res = await request(t.app)
      .post('/api/v1/groups')
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({ team_id: team.id, name: 'Group A' })
      .expect(201);
    expect(res.body.data.slug).toBe('group-a');
    expect(res.body.data.team_id).toBe(team.id);
  });

  it('POST /api/v1/groups rejects a missing team', async () => {
    const res = await request(t.app)
      .post('/api/v1/groups')
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({ team_id: 99999, name: 'Orphan' })
      .expect(400);
    expect(res.body.error.code).toBe('BAD_REQUEST');
  });

  it('DELETE /api/v1/groups/:id removes a group', async () => {
    const team = await insertTeam(t.handle.db, { name: 'T', slug: 't' });
    const group = await insertGroup(t.handle.db, {
      teamId: team.id,
      name: 'G',
      slug: 't-group',
    });
    const res = await request(t.app)
      .delete(`/api/v1/groups/${group.id}`)
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .expect(200);
    expect(res.body.data.deleted).toBe(true);
  });
});