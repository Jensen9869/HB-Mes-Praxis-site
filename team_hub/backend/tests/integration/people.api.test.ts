import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { insertTeam } from '../fixtures/teams.fixture.js';
import { insertCategory, insertPerson } from '../fixtures/people.fixture.js';
import {
  createTestApp,
  resetAllTables,
  type TestApp,
} from '../helpers/test-app.js';

const ADMIN_KEY =
  process.env.ADMIN_API_KEY ?? 'bm-teamhub-dev-admin-key-change-me';

describe('People API', () => {
  let t: TestApp;

  beforeAll(async () => {
    t = await createTestApp();
    await resetAllTables(t.handle);
  });

  afterAll(async () => {
    await t.handle.sqlite.close();
  });

  it('POST /api/v1/people requires authentication', async () => {
    const res = await request(t.app)
      .post('/api/v1/people')
      .send({ first_name: 'X', last_name: 'Y' })
      .expect(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('POST /api/v1/people creates a person with a slug and category context', async () => {
    const category = await insertCategory(t.handle.db, {
      name: 'BM Associates',
      slug: 'associates',
    });
    const res = await request(t.app)
      .post('/api/v1/people')
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({
        first_name: 'Tsireletso',
        last_name: 'Thatho',
        category: category.slug,
        role: 'Full-Stack Developer',
      })
      .expect(201);
    expect(res.body.data.slug).toBe('tsireletso-thatho');
    expect(res.body.data.category).toBe('associates');
    expect(res.body.data.category_name).toBe('BM Associates');
  });

  it('GET /api/v1/people lists active people with pagination envelope', async () => {
    const res = await request(t.app).get('/api/v1/people').expect(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.total).toBe(1);
    expect(res.body.data.page).toBe(1);
    expect(res.body.data.pageSize).toBe(20);
    expect(res.body.data.data[0].slug).toBe('tsireletso-thatho');
  });

  it('GET /api/v1/people?search= filters across name fields', async () => {
    const res = await request(t.app)
      .get('/api/v1/people?search=tsirele')
      .expect(200);
    expect(res.body.data.data).toHaveLength(1);
    expect(res.body.data.data[0].first_name).toBe('Tsireletso');
  });

  it('GET /api/v1/people?team= filters by team slug', async () => {
    const team = await insertTeam(t.handle.db, {
      name: 'Web Dev',
      slug: 'web-dev',
    });
    await insertPerson(t.handle.db, {
      firstName: 'Rohan',
      lastName: 'Marsh',
      slug: 'rohan-marsh',
      teamId: team.id,
    });
    const res = await request(t.app)
      .get('/api/v1/people?team=web-dev')
      .expect(200);
    expect(res.body.data.data).toHaveLength(1);
    expect(res.body.data.data[0].slug).toBe('rohan-marsh');
  });

  it('GET /api/v1/people?status= filters by category slug', async () => {
    const alumni = await insertCategory(t.handle.db, {
      name: 'BM Alumni',
      slug: 'alumni',
    });
    await insertPerson(t.handle.db, {
      firstName: 'Alum',
      lastName: 'One',
      slug: 'alum-one',
      categoryId: alumni.id,
    });
    const res = await request(t.app)
      .get('/api/v1/people?status=alumni')
      .expect(200);
    expect(res.body.data.data).toHaveLength(1);
    expect(res.body.data.data[0].slug).toBe('alum-one');
  });

  it('GET /api/v1/people/slug/:slug returns full person profile', async () => {
    const res = await request(t.app)
      .get('/api/v1/people/slug/tsireletso-thatho')
      .expect(200);
    expect(res.body.data.role).toBe('Full-Stack Developer');
    expect(res.body.data.is_active).toBe(true);
  });

  it('GET /api/v1/people/:idOrSlug resolves by id or slug', async () => {
    const byId = await request(t.app)
      .get('/api/v1/people/tsireletso-thatho')
      .expect(200);
    expect(byId.body.data.slug).toBe('tsireletso-thatho');

    const created = await insertPerson(t.handle.db, {
      firstName: 'Id',
      lastName: 'Lookup',
      slug: 'id-lookup',
    });
    const byNumeric = await request(t.app)
      .get(`/api/v1/people/${created.id}`)
      .expect(200);
    expect(byNumeric.body.data.slug).toBe('id-lookup');
  });

  it('GET /api/v1/people/slug/:slug returns 404 for unknown', async () => {
    const res = await request(t.app)
      .get('/api/v1/people/slug/nobody')
      .expect(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  it('PATCH /api/v1/people/:id updates fields and keeps slug stable', async () => {
    const created = await insertPerson(t.handle.db, {
      firstName: 'Patch',
      lastName: 'Target',
      slug: 'patch-target',
    });
    const res = await request(t.app)
      .patch(`/api/v1/people/${created.id}`)
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({ role: 'Lead' })
      .expect(200);
    expect(res.body.data.role).toBe('Lead');
    expect(res.body.data.slug).toBe('patch-target');
  });

  it('PATCH regenerates slug when the name changes', async () => {
    const created = await insertPerson(t.handle.db, {
      firstName: 'Old',
      lastName: 'Name',
      slug: 'old-name',
    });
    const res = await request(t.app)
      .patch(`/api/v1/people/${created.id}`)
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({ first_name: 'New' })
      .expect(200);
    expect(res.body.data.slug).toBe('new-name');
  });

  it('DELETE /api/v1/people/:id removes a person', async () => {
    const created = await insertPerson(t.handle.db, {
      firstName: 'Delete',
      lastName: 'Me',
      slug: 'delete-me',
    });
    const res = await request(t.app)
      .delete(`/api/v1/people/${created.id}`)
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .expect(200);
    expect(res.body.data.deleted).toBe(true);

    const check = await request(t.app)
      .get(`/api/v1/people/slug/delete-me`)
      .expect(404);
    expect(check.body.error.code).toBe('NOT_FOUND');
  });

  it('validation rejects a missing first_name', async () => {
    const res = await request(t.app)
      .post('/api/v1/people')
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({ last_name: 'Only' })
      .expect(422);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});