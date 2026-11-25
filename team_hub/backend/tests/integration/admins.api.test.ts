import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  createTestApp,
  resetAllTables,
  type TestApp,
} from '../helpers/test-app.js';
import type { AdminWithInitialPassword } from '../../src/modules/admins/admin.schemas.js';
import {
  getDeliveredEmails,
  resetDeliveredEmails,
  type SentEmail,
} from '../../src/shared/utils/email.js';

const ADMIN_KEY =
  process.env.ADMIN_API_KEY ?? 'bm-teamhub-dev-admin-key-change-me';
const ADMIN_EMAIL = 'admin@birthdaymessaging.com';
const ADMIN_PASSWORD = 'bm-teamhub-dev-admin-password-change-me';

/** Most recent email sent to a given address (reverse-chronological). */
function lastEmailTo(address: string): SentEmail | undefined {
  return [...getDeliveredEmails()].reverse().find(
    (e) => e.to.toLowerCase() === address.toLowerCase(),
  );
}

/** Extracts the one-time token from an emailed reset/confirm link. */
function tokenFromEmail(email: SentEmail | undefined): string {
  expect(email, 'expected a delivered email').toBeDefined();
  const match = email!.text.match(/[?&]token=([^&\s]+)/);
  expect(match, `no token in delivered email to ${email!.to}`).toBeTruthy();
  return decodeURIComponent(match![1]!);
}

describe('Admin Accounts API', () => {
  let t: TestApp;
  let adminToken: string;
  let adminId: number;

  const adminHeaders = () => ({ Authorization: `Bearer ${adminToken}` });

  async function createAdmin(overrides: Record<string, string> = {}) {
    const email = overrides.email ?? `admin-${Date.now()}@birthdaymessaging.com`;
    const res = await request(t.app)
      .post('/api/v1/admin/admins')
      .set(adminHeaders())
      .send({
        first_name: overrides.first_name ?? 'Test',
        last_name: overrides.last_name ?? 'User',
        email,
        role: overrides.role ?? 'admin',
      })
      .expect(201);
    return res.body.data as AdminWithInitialPassword;
  }

  function loginAs(created: AdminWithInitialPassword) {
    return request(t.app)
      .post('/api/v1/auth/login')
      .send({
        email: created.admin.email,
        password: created.initial_password,
      });
  }

  beforeAll(async () => {
    t = await createTestApp();
    await resetAllTables(t.handle);
    await t.handle.sqlite.close();
    t = await createTestApp();
    resetDeliveredEmails();

    const login = await request(t.app)
      .post('/api/v1/auth/login')
      .send({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD })
      .expect(200);
    adminToken = login.body.data.token;
    adminId = login.body.data.user.id;
  });

  afterAll(async () => {
    await t.handle.sqlite.close();
  });

  it('lists administrator accounts', async () => {
    const res = await request(t.app)
      .get('/api/v1/admin/admins')
      .set(adminHeaders())
      .expect(200);
    expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    expect(res.body.data[0].email).toBe(ADMIN_EMAIL);
  });

  it('requires the admin role', async () => {
    const res = await request(t.app)
      .get('/api/v1/admin/admins')
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .expect(200);
    expect(res.body.data.length).toBeGreaterThanOrEqual(1);
  });

  it('creates an administrator with a unique random initial password (hashed, never exposed)', async () => {
    const created = await createAdmin({
      email: 'jane.doe@birthdaymessaging.com',
      first_name: 'Jane',
      last_name: 'Doe',
    });
    const { admin, initial_password } = created;

    expect(admin.id).toBeDefined();
    expect(admin.email).toBe('jane.doe@birthdaymessaging.com');
    expect(admin.first_name).toBe('Jane');
    expect(admin.role).toBe('admin');
    expect(admin.is_active).toBe(true);
    expect(admin.must_change_password).toBe(true);
    expect(admin.totp_enabled).toBe(false);
    expect(initial_password.length).toBeGreaterThanOrEqual(12);
    expect(initial_password).not.toBe('Pa$$wor@123!');
    expect(admin).not.toHaveProperty('password_hash');
    expect(JSON.stringify(admin)).not.toContain(initial_password);

    const result = t.handle.sqlite.prepare(
      'SELECT password_hash FROM admin_users WHERE id = ?',
    ).all([admin.id]);
    const hashRow = (result as Array<{ password_hash: string }>)[0];
    expect(hashRow).toBeDefined();
    expect(hashRow!.password_hash).toMatch(/^scrypt\$/);
    expect(hashRow!.password_hash).not.toContain(initial_password);

    // The initial password is emailed to the new administrator (test mode
    // records delivery instead of sending via SMTP).
    const email = lastEmailTo(admin.email);
    expect(email).toBeDefined();
    expect(email!.subject).toContain('BM TeamHub administrator account');
    expect(email!.text).toContain(initial_password);
  });

  it('rejects duplicate administrator emails', async () => {
    await request(t.app)
      .post('/api/v1/admin/admins')
      .set(adminHeaders())
      .send({
        first_name: 'Jane',
        last_name: 'Doe',
        email: 'jane.doe@birthdaymessaging.com',
      })
      .expect(409);
  });

  it('new administrator logs in with the initial password and must change it on first login', async () => {
    const created = await createAdmin();
    const login = await loginAs(created);
    expect(login.body.data.user.mustChangePassword).toBe(true);
    const token = login.body.data.token;

    // Must change password before accessing other admin functionality.
    const blocked = await request(t.app)
      .get('/api/v1/admin/admins')
      .set('Authorization', `Bearer ${token}`)
      .expect(403);
    expect(blocked.body.error.code).toBe('PASSWORD_CHANGE_REQUIRED');

    const change = await request(t.app)
      .post('/api/v1/auth/change-password')
      .set('Authorization', `Bearer ${token}`)
      .send({
        currentPassword: created.initial_password,
        newPassword: 'Changed-Pass-4321!',
      })
      .expect(200);
    expect(change.body.data.changed).toBe(true);
    // The password change reissues a fresh session token and revokes the old
    // one, so the reissued token must be used from here on.
    const reissuedToken = change.body.data.token as string;
    expect(typeof reissuedToken).toBe('string');

    const access = await request(t.app)
      .get('/api/v1/admin/admins')
      .set('Authorization', `Bearer ${reissuedToken}`)
      .expect(200);
    expect(access.body.data.length).toBeGreaterThanOrEqual(1);

    // The initial password no longer works.
    await request(t.app)
      .post('/api/v1/auth/login')
      .send({ email: created.admin.email, password: created.initial_password })
      .expect(401);
  });

  it('enforces role permissions (editor cannot manage administrators)', async () => {
    const created = await createAdmin({ role: 'editor' });
    const login = await loginAs(created);
    const editorToken = login.body.data.token;

    const change = await request(t.app)
      .post('/api/v1/auth/change-password')
      .set('Authorization', `Bearer ${editorToken}`)
      .send({
        currentPassword: created.initial_password,
        newPassword: 'Editor-Pass-5555!',
      })
      .expect(200);
    expect(change.body.data.changed).toBe(true);

    // The editor's change-password reissued a fresh session token and revoked
    // the old one, so the reissued token must be used from here on.
    const editorSessionToken = change.body.data.token as string;

    const res = await request(t.app)
      .get('/api/v1/admin/admins')
      .set('Authorization', `Bearer ${editorSessionToken}`)
      .expect(403);
    expect(res.body.error.code).toBe('FORBIDDEN');

    await request(t.app)
      .patch(`/api/v1/admin/admins/${created.admin.id}`)
      .set(adminHeaders())
      .send({ is_active: false })
      .expect(200);
  });

  it('updates an administrator profile and status', async () => {
    const created = await createAdmin();
    const res = await request(t.app)
      .patch(`/api/v1/admin/admins/${created.admin.id}`)
      .set(adminHeaders())
      .send({ first_name: 'Bobby', role: 'viewer' })
      .expect(200);
    expect(res.body.data.admin.first_name).toBe('Bobby');
    expect(res.body.data.admin.role).toBe('viewer');
  });

  it('stages an email change and applies it only after confirmation', async () => {
    const created = await createAdmin();

    const res = await request(t.app)
      .patch(`/api/v1/admin/admins/${created.admin.id}`)
      .set(adminHeaders())
      .send({ email: 'new.address@birthdaymessaging.com' })
      .expect(200);
    expect(res.body.data.admin.email).toBe(created.admin.email);
    expect(res.body.data.admin.pending_email).toBe('new.address@birthdaymessaging.com');
    // With email delivery operational the confirmation token is emailed, not
    // returned in the response.
    expect(res.body.data.email_confirmation).toBeDefined();
    expect(res.body.data.email_confirmation.token).toBeUndefined();
    const token = tokenFromEmail(lastEmailTo('new.address@birthdaymessaging.com'));

    // The staged email is not usable yet.
    await request(t.app)
      .post('/api/v1/auth/login')
      .send({
        email: 'new.address@birthdaymessaging.com',
        password: created.initial_password,
      })
      .expect(401);

    // Wrong admin (bootstrap) cannot confirm another account's change.
    await request(t.app)
      .post('/api/v1/auth/email/confirm')
      .set(adminHeaders())
      .send({ token })
      .expect(400);

    // The account owner confirms with a live session.
    const ownerLogin = await loginAs(created);
    const ownerToken = ownerLogin.body.data.token;
    const change = await request(t.app)
      .post('/api/v1/auth/change-password')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        currentPassword: created.initial_password,
        newPassword: 'Owner-Pass-8888!',
      })
      .expect(200);
    expect(change.body.data.changed).toBe(true);
    // The password change reissued a fresh session token (old one revoked).
    const ownerSessionToken = change.body.data.token as string;

    const confirm = await request(t.app)
      .post('/api/v1/auth/email/confirm')
      .set('Authorization', `Bearer ${ownerSessionToken}`)
      .send({ token })
      .expect(200);
    expect(confirm.body.data.user.email).toBe('new.address@birthdaymessaging.com');

    const row = t.handle.sqlite.prepare(
      'SELECT email, pending_email FROM admin_users WHERE id = ?',
    ).all([created.admin.id]);
    const adminRow = (row as Array<{ email: string; pending_email: string | null }>)[0];
    expect(adminRow?.email).toBe('new.address@birthdaymessaging.com');
    expect(adminRow?.pending_email).toBeNull();
  });

  it('rejects a stale email confirmation token', async () => {
    const created = await createAdmin();
    await request(t.app)
      .patch(`/api/v1/admin/admins/${created.admin.id}`)
      .set(adminHeaders())
      .send({ email: 'first.pending@birthdaymessaging.com' })
      .expect(200);
    const token = tokenFromEmail(lastEmailTo('first.pending@birthdaymessaging.com'));

    // A second change supersedes the first token.
    await request(t.app)
      .patch(`/api/v1/admin/admins/${created.admin.id}`)
      .set(adminHeaders())
      .send({ email: 'second.pending@birthdaymessaging.com' })
      .expect(200);

    const ownerLogin = await loginAs(created);
    const ownerToken = ownerLogin.body.data.token;
    const change = await request(t.app)
      .post('/api/v1/auth/change-password')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        currentPassword: created.initial_password,
        newPassword: 'Stale-Pass-9999!',
      })
      .expect(200);
    expect(change.body.data.changed).toBe(true);
    // The password change reissued a fresh session token (old one revoked).
    const ownerSessionToken = change.body.data.token as string;

    const confirm = await request(t.app)
      .post('/api/v1/auth/email/confirm')
      .set('Authorization', `Bearer ${ownerSessionToken}`)
      .send({ token })
      .expect(400);
    expect(confirm.body.error.code).toBe('BAD_REQUEST');
  });

  it('deactivated administrators cannot authenticate', async () => {
    const created = await createAdmin();
    await request(t.app)
      .patch(`/api/v1/admin/admins/${created.admin.id}`)
      .set(adminHeaders())
      .send({ is_active: false })
      .expect(200);

    await loginAs(created).expect(401);

    await request(t.app)
      .patch(`/api/v1/admin/admins/${created.admin.id}`)
      .set(adminHeaders())
      .send({ is_active: true })
      .expect(200);

    await loginAs(created).expect(200);
  });

  it('cannot deactivate your own account', async () => {
    const res = await request(t.app)
      .patch(`/api/v1/admin/admins/${adminId}`)
      .set(adminHeaders())
      .send({ is_active: false })
      .expect(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });

  it('soft-deletes (deactivates) via DELETE', async () => {
    const created = await createAdmin();
    await request(t.app)
      .delete(`/api/v1/admin/admins/${created.admin.id}`)
      .set(adminHeaders())
      .expect(200);

    const row = t.handle.sqlite.prepare(
      'SELECT is_active FROM admin_users WHERE id = ?',
    ).all([created.admin.id]);
    const isActiveRow = (row as Array<{ is_active: number }>)[0];
    expect(isActiveRow?.is_active).toBe(0);
  });

  it('resets a password to a fresh random value and forces a change', async () => {
    const created = await createAdmin();

    const res = await request(t.app)
      .post(`/api/v1/admin/admins/${created.admin.id}/reset-password`)
      .set(adminHeaders())
      .expect(200);
    const reset = res.body.data as AdminWithInitialPassword;
    expect(reset.admin.must_change_password).toBe(true);
    expect(reset.initial_password.length).toBeGreaterThanOrEqual(12);
    expect(reset.initial_password).not.toBe(created.initial_password);

    // The fresh initial password is emailed to the administrator.
    const resetEmail = lastEmailTo(created.admin.email);
    expect(resetEmail).toBeDefined();
    expect(resetEmail!.text).toContain(reset.initial_password);

    // Old initial password no longer works; the new one does.
    await request(t.app)
      .post('/api/v1/auth/login')
      .send({ email: created.admin.email, password: created.initial_password })
      .expect(401);

    const login = await request(t.app)
      .post('/api/v1/auth/login')
      .send({ email: created.admin.email, password: reset.initial_password })
      .expect(200);
    expect(login.body.data.user.mustChangePassword).toBe(true);
  });

  it('records security and admin lifecycle events in the audit log', async () => {
    await request(t.app)
      .post('/api/v1/auth/login')
      .send({ email: 'unknown.user@birthdaymessaging.com', password: 'x' })
      .expect(401);

    const auditRows = t.handle.sqlite.prepare(
      'SELECT action, entity_type, entity_id, success, ip FROM audit_logs ORDER BY id',
    ).all() as Array<{
      action: string;
      entity_type: string;
      entity_id: string | null;
      success: number | null;
      ip: string | null;
    }>;
    const actions = auditRows.map((r) => r.action);

    expect(actions).toContain('auth.login.success');
    expect(actions).toContain('auth.login.failed');
    expect(actions).toContain('admin.created');
    expect(actions).toContain('admin.updated');
    expect(actions).toContain('admin.deactivated');
    expect(actions).toContain('admin.password_reset');
    expect(actions).toContain('admin.email_change_requested');
    expect(actions).toContain('admin.email_changed');
    expect(actions).toContain('auth.password_changed');

    const failed = auditRows.find(
      (r) => r.action === 'auth.login.failed' && r.entity_id === 'unknown.user@birthdaymessaging.com',
    );
    expect(failed).toBeDefined();
    expect(failed?.success).toBe(0);
    expect(failed?.ip).toBeTruthy();
  });
});