import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { insertTeam } from '../fixtures/teams.fixture.js';
import {
  createTestApp,
  resetAllTables,
  type TestApp,
} from '../helpers/test-app.js';

const ADMIN_KEY =
  process.env.ADMIN_API_KEY ?? 'bm-teamhub-dev-admin-key-change-me';

describe('Teams API', () => {
  let t: TestApp;

  beforeAll(async () => {
    t = await createTestApp();
    await resetAllTables(t.handle);
  });

  afterAll(async () => {
    await t.handle.sqlite.close();
  });

  it('GET /api/v1/teams lists active teams with snake_case wire fields', async () => {
    await insertTeam(t.handle.db, { name: 'Web Dev', slug: 'web-dev' });
    await insertTeam(t.handle.db, { name: 'Ether', slug: 'ether' });

    const res = await request(t.app).get('/api/v1/teams').expect(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveLength(2);
    const webDev = res.body.data.find(
      (team: { slug: string }) => team.slug === 'web-dev',
    );
    expect(webDev).toMatchObject({
      slug: 'web-dev',
      member_count: 0,
      group_count: 0,
      capabilities: [],
      project_lead_id: null,
      project_lead_name: null,
      display_order: 0,
    });
  });

  it('GET /api/v1/teams/:slug returns team detail', async () => {
    const team = await insertTeam(t.handle.db, {
      name: 'Cyber Security',
      slug: 'cyber-security',
    });
    await insertTeam(t.handle.db, { name: 'X', slug: 'x' });

    const res = await request(t.app)
      .get(`/api/v1/teams/${team.slug}`)
      .expect(200);
    expect(res.body.data.id).toBe(team.id);
    expect(res.body.data.name).toBe('Cyber Security');
    expect(res.body.data.groups).toEqual([]);
    expect(res.body.data.members).toEqual([]);
    expect(res.body.data.project_lead).toBeNull();
    expect(res.body.data.group_count).toBe(0);
  });

  it('GET /api/v1/teams/:slug returns 404 for unknown slug', async () => {
    const res = await request(t.app).get('/api/v1/teams/does-not-exist').expect(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  it('POST /api/v1/teams requires authentication', async () => {
    const res = await request(t.app)
      .post('/api/v1/teams')
      .send({ name: 'Unauthorized' })
      .expect(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('POST /api/v1/teams creates a team and generates a slug', async () => {
    const res = await request(t.app)
      .post('/api/v1/teams')
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({
        name: 'BM Blueprint',
        description: 'Strategy',
        capabilities: ['Systems Architecture'],
      })
      .expect(201);
    expect(res.body.data.slug).toBe('bm-blueprint');
    expect(res.body.data.name).toBe('BM Blueprint');
    expect(res.body.data.capabilities).toEqual(['Systems Architecture']);
  });

  it('PATCH /api/v1/teams/:id updates a team', async () => {
    const team = await insertTeam(t.handle.db, { name: 'HR', slug: 'hr' });
    const res = await request(t.app)
      .patch(`/api/v1/teams/${team.id}`)
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({ description: 'People operations' })
      .expect(200);
    expect(res.body.data.description).toBe('People operations');
  });

  it('DELETE /api/v1/teams/:id removes a team', async () => {
    const team = await insertTeam(t.handle.db, { name: 'Temp', slug: 'temp' });
    const res = await request(t.app)
      .delete(`/api/v1/teams/${team.id}`)
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .expect(200);
    expect(res.body.data.deleted).toBe(true);
  });
});