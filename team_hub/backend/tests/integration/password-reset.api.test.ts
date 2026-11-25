import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  createTestApp,
  resetAllTables,
  type TestApp,
} from '../helpers/test-app.js';
import {
  getDeliveredEmails,
  resetDeliveredEmails,
} from '../../src/shared/utils/email.js';

const ADMIN_KEY =
  process.env.ADMIN_API_KEY ?? 'bm-teamhub-dev-admin-key-change-me';

function resetEmailFor(address: string): string | null {
  const email = [...getDeliveredEmails()]
    .reverse()
    .find(
      (e) =>
        e.to.toLowerCase() === address.toLowerCase() &&
        e.subject.includes('Reset your BM TeamHub password'),
    );
  if (!email) {
    return null;
  }
  const match = email.text.match(/[?&]token=([^&\s]+)/);
  if (!match) {
    throw new Error(`no token in reset email to ${address}`);
  }
  return decodeURIComponent(match[1]!);
}

describe('Password Reset API', () => {
  let t: TestApp;
  let created: { id: number; email: string };

  const adminHeaders = () => ({
    Authorization: `Bearer ${ADMIN_KEY}`,
  });

  beforeAll(async () => {
    t = await createTestApp();
    await resetAllTables(t.handle);
    await t.handle.sqlite.close();
    t = await createTestApp();
    resetDeliveredEmails();

    // Create a normal administrator so we can exercise the reset flow on a
    // non-bootstrap account.
    const email = 'reset.me@birthdaymessaging.com';
    const res = await request(t.app)
      .post('/api/v1/admin/admins')
      .set(adminHeaders())
      .send({
        first_name: 'Reset',
        last_name: 'Me',
        email,
        role: 'editor',
      })
      .expect(201);
    created = { id: res.body.data.admin.id, email };
  });

  afterAll(async () => {
    await t.handle.sqlite.close();
  });

  it('responds identically for existing and unknown emails (no enumeration)', async () => {
    const known = await request(t.app)
      .post('/api/v1/auth/forgot-password')
      .send({ email: created.email })
      .expect(200);
    const unknown = await request(t.app)
      .post('/api/v1/auth/forgot-password')
      .send({ email: 'no.such.user@birthdaymessaging.com' })
      .expect(200);

    expect(known.body.data).toEqual({ requested: true });
    expect(unknown.body.data).toEqual({ requested: true });
  });

  it('emails a reset link only to real, active accounts', async () => {
    await request(t.app)
      .post('/api/v1/auth/forgot-password')
      .send({ email: 'no.such.user@birthdaymessaging.com' })
      .expect(200);
    expect(resetEmailFor('no.such.user@birthdaymessaging.com')).toBeNull();

    await request(t.app)
      .post('/api/v1/auth/forgot-password')
      .send({ email: created.email })
      .expect(200);
    expect(resetEmailFor(created.email)).toBeTruthy();
  });

  it('resets the password via the emailed link', async () => {
    await request(t.app)
      .post('/api/v1/auth/forgot-password')
      .send({ email: created.email })
      .expect(200);
    const token = resetEmailFor(created.email)!;
    const newPassword = 'Brand-New-Pass-123!';

    const res = await request(t.app)
      .post('/api/v1/auth/reset-password')
      .send({ token, newPassword })
      .expect(200);
    expect(res.body.data).toEqual({ reset: true });

    // Old password no longer works.
    await request(t.app)
      .post('/api/v1/auth/login')
      .send({ email: created.email, password: 'whatever-old-pass' })
      .expect(401);

    // New password works and no password change is forced (user chose it).
    const login = await request(t.app)
      .post('/api/v1/auth/login')
      .send({ email: created.email, password: newPassword })
      .expect(200);
    expect(login.body.data.user.mustChangePassword).toBe(false);
  });

  it('makes the reset token single-use', async () => {
    await request(t.app)
      .post('/api/v1/auth/forgot-password')
      .send({ email: created.email })
      .expect(200);
    const token = resetEmailFor(created.email)!;

    await request(t.app)
      .post('/api/v1/auth/reset-password')
      .send({ token, newPassword: 'First-Use-Pass-456!' })
      .expect(200);

    const second = await request(t.app)
      .post('/api/v1/auth/reset-password')
      .send({ token, newPassword: 'Second-Use-Pass-789!' })
      .expect(400);
    expect(second.body.error.code).toBe('BAD_REQUEST');

    // The second password was never applied.
    await request(t.app)
      .post('/api/v1/auth/login')
      .send({ email: created.email, password: 'Second-Use-Pass-789!' })
      .expect(401);
    await request(t.app)
      .post('/api/v1/auth/login')
      .send({ email: created.email, password: 'First-Use-Pass-456!' })
      .expect(200);
  });

  it('rejects an invalid token', async () => {
    const res = await request(t.app)
      .post('/api/v1/auth/reset-password')
      .send({ token: 'not-a-real-token', newPassword: 'Whatever-Pass-111!' })
      .expect(400);
    expect(res.body.error.code).toBe('BAD_REQUEST');
  });

  it('rejects an expired token', async () => {
    await request(t.app)
      .post('/api/v1/auth/forgot-password')
      .send({ email: created.email })
      .expect(200);
    const token = resetEmailFor(created.email)!;

    // Force the stored token to expire.
    t.handle.sqlite.prepare(
      "UPDATE admin_users SET reset_token_expires_at = datetime('now', '-2 hours') WHERE email = ?",
    ).run(created.email);

    const res = await request(t.app)
      .post('/api/v1/auth/reset-password')
      .send({ token, newPassword: 'Expired-Pass-222!' })
      .expect(400);
    expect(res.body.error.code).toBe('BAD_REQUEST');
  });

  it('records password reset security events in the audit log', async () => {
    const queryResult = t.handle.sqlite.prepare(
      'SELECT action, entity_id, success FROM audit_logs WHERE action LIKE ? ORDER BY id',
    ).all(['auth.password_reset%']);
    const rows = queryResult as Array<{
      action: string;
      entity_id: string | null;
      success: number;
    }>;
    const actions = rows.map((r) => r.action);

    expect(actions).toContain('auth.password_reset_requested');
    expect(actions).toContain('auth.password_reset');

    const unknown = rows.find(
      (r) =>
        r.action === 'auth.password_reset_requested' &&
        r.entity_id === 'no.such.user@birthdaymessaging.com',
    );
    expect(unknown).toBeDefined();
    expect(unknown!.success).toBe(0);
  });
});