import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  createTestApp,
  resetAllTables,
  type TestApp,
} from '../helpers/test-app.js';

const ADMIN_EMAIL = 'admin@birthdaymessaging.com';
const ADMIN_PASSWORD = 'bm-teamhub-dev-admin-password-change-me';

describe('Audit Logs API (read-only)', () => {
  let t: TestApp;

  beforeAll(async () => {
    t = await createTestApp();
    await resetAllTables(t.handle);
    await t.handle.sqlite.close();
    t = await createTestApp();
  });

  afterAll(async () => {
    await t.handle.sqlite.close();
  });

  async function loginAs(email: string, password: string): Promise<string> {
    const res = await request(t.app)
      .post('/api/v1/auth/login')
      .send({ email, password })
      .expect(200);
    return res.body.data.token;
  }

  it('requires authentication', async () => {
    await request(t.app).get('/api/v1/admin/audit-logs').expect(401);
  });

  it('returns a paginated, newest-first audit trail for admins', async () => {
    const token = await loginAs(ADMIN_EMAIL, ADMIN_PASSWORD);

    const res = await request(t.app)
      .get('/api/v1/admin/audit-logs')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data.data)).toBe(true);
    expect(res.body.data.data.length).toBeGreaterThan(0);
    expect(res.body.data.pagination).toMatchObject({
      total: expect.any(Number),
      page: 1,
      pageSize: 20,
      totalPages: expect.any(Number),
      hasNextPage: expect.any(Boolean),
      hasPrevPage: expect.any(Boolean),
    });

    const actions = res.body.data.data.map((e: { action: string }) => e.action);
    expect(actions).toContain('auth.login.success');
    // Newest first.
    const times = res.body.data.data.map((e: { created_at: string }) => e.created_at);
    expect([...times].sort().reverse()).toEqual(times);
  });

  it('filters by action and paginates', async () => {
    const token = await loginAs(ADMIN_EMAIL, ADMIN_PASSWORD);

    const res = await request(t.app)
      .get('/api/v1/admin/audit-logs')
      .set('Authorization', `Bearer ${token}`)
      .query({ action: 'auth.login.success', limit: 2, page: 1 })
      .expect(200);

    expect(res.body.data.data.length).toBeLessThanOrEqual(2);
    for (const entry of res.body.data.data) {
      expect(entry.action).toBe('auth.login.success');
    }
  });

  it('rejects non-admin roles', async () => {
    const adminToken = await loginAs(ADMIN_EMAIL, ADMIN_PASSWORD);

    const created = await request(t.app)
      .post('/api/v1/admin/admins')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        first_name: 'Audit',
        last_name: 'Editor',
        email: 'audit.editor@birthdaymessaging.com',
        role: 'editor',
      })
      .expect(201);

    const editorToken = await loginAs(
      created.body.data.admin.email,
      created.body.data.initial_password,
    );

    await request(t.app)
      .get('/api/v1/admin/audit-logs')
      .set('Authorization', `Bearer ${editorToken}`)
      .expect(403);
  });

  it('is strictly read-only (no create/update/delete routes)', async () => {
    const token = await loginAs(ADMIN_EMAIL, ADMIN_PASSWORD);
    await request(t.app)
      .post('/api/v1/admin/audit-logs')
      .set('Authorization', `Bearer ${token}`)
      .send({ action: 'made.up' })
      .expect((res) => {
        expect([404, 405]).toContain(res.status);
      });
  });
});