import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { insertCategory } from '../fixtures/people.fixture.js';
import {
  createTestApp,
  resetAllTables,
  type TestApp,
} from '../helpers/test-app.js';

const ADMIN_KEY =
  process.env.ADMIN_API_KEY ?? 'bm-teamhub-dev-admin-key-change-me';

describe('Categories API', () => {
  let t: TestApp;

  beforeAll(async () => {
    t = await createTestApp();
    await resetAllTables(t.handle);
  });

  afterAll(async () => {
    await t.handle.sqlite.close();
  });

  it('GET /api/v1/categories returns public categories only', async () => {
    await insertCategory(t.handle.db, {
      name: 'BM Associates',
      slug: 'associates',
      isPublic: true,
    });
    await insertCategory(t.handle.db, {
      name: 'BM Employees',
      slug: 'employees',
      isPublic: false,
    });

    const res = await request(t.app).get('/api/v1/categories').expect(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].slug).toBe('associates');
    expect(res.body.data[0].key).toBe('associates');
    expect(res.body.data[0].member_count).toBe(0);
    expect(res.body.data[0].public_visibility).toBe(true);
  });

  it('GET /api/v1/categories?includeHidden=true requires admin', async () => {
    const res = await request(t.app)
      .get('/api/v1/categories?includeHidden=true')
      .expect(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('GET /api/v1/categories?includeHidden=true lists all categories for admin', async () => {
    const res = await request(t.app)
      .get('/api/v1/categories?includeHidden=true')
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .expect(200);
    expect(res.body.data).toHaveLength(2);
  });

  it('GET /api/v1/categories/slug/:slug returns a category', async () => {
    const res = await request(t.app)
      .get('/api/v1/categories/slug/associates')
      .expect(200);
    expect(res.body.data.name).toBe('BM Associates');
    expect(res.body.data.key).toBe('associates');
  });

  it('GET /api/v1/categories/:slug is an alias for slug lookup', async () => {
    const res = await request(t.app)
      .get('/api/v1/categories/associates')
      .expect(200);
    expect(res.body.data.slug).toBe('associates');
  });

  it('GET /api/v1/categories/slug/:slug returns 404 for unknown', async () => {
    const res = await request(t.app)
      .get('/api/v1/categories/slug/nope')
      .expect(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  it('POST /api/v1/categories creates a category (admin)', async () => {
    const res = await request(t.app)
      .post('/api/v1/categories')
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({ name: 'BM Partners', public_visibility: true })
      .expect(201);
    expect(res.body.data.slug).toBe('bm-partners');
    expect(res.body.data.key).toBe('bm-partners');
  });
});