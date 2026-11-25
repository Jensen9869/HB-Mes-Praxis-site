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

const ADMIN_HEADERS = {
  Authorization: `Bearer ${ADMIN_KEY}`,
};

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

const login = async (app: TestApp['app'], email: string, password: string) => {
  const res = await request(app)
    .post('/api/v1/auth/login')
    .send({ email, password })
    .expect(200);
  return res.body.data.token as string;
};

const meWith = (app: TestApp['app'], token: string) =>
  request(app)
    .get('/api/v1/auth/me')
    .set('Authorization', `Bearer ${token}`);

describe('Token revocation (token_version)', () => {
  let t: TestApp;
  let adminId: number;
  const email = 'revoke.me@birthdaymessaging.com';
  let password: string;

  const changePassword = (token: string, current: string, next: string) =>
    request(t.app)
      .post('/api/v1/auth/change-password')
      .set('Authorization', `Bearer ${token}`)
      .send({ currentPassword: current, newPassword: next });

  beforeAll(async () => {
    t = await createTestApp();
    await resetAllTables(t.handle);
    await t.handle.sqlite.close();
    t = await createTestApp();
    resetDeliveredEmails();

    const res = await request(t.app)
      .post('/api/v1/admin/admins')
      .set(ADMIN_HEADERS)
      .send({
        first_name: 'Revoke',
        last_name: 'Me',
        email,
        role: 'editor',
      })
      .expect(201);
    adminId = res.body.data.admin.id;
    password = res.body.data.initial_password as string;
  });

  afterAll(async () => {
    await t.handle.sqlite.close();
  });

  it('reissues a fresh token and revokes the old one on password change', async () => {
    const tokenA = await login(t.app, email, password);
    await meWith(t.app, tokenA).expect(200);

    const next = 'Revoked-Pass-111!';
    const res = await changePassword(tokenA, password, next).expect(200);
    expect(res.body.data.changed).toBe(true);
    expect(typeof res.body.data.token).toBe('string');
    expect(res.body.data.token).not.toBe(tokenA);

    // The previously issued token is revoked immediately.
    await meWith(t.app, tokenA).expect(401);
    // The reissued token keeps this device signed in.
    await meWith(t.app, res.body.data.token).expect(200);

    password = next;
  });

  it('revokes every other session when signing out all devices', async () => {
    const tokenC = await login(t.app, email, password);
    await meWith(t.app, tokenC).expect(200);

    const res = await request(t.app)
      .post('/api/v1/auth/logout-all')
      .set('Authorization', `Bearer ${tokenC}`)
      .expect(200);
    expect(res.body.data.loggedOutAllDevices).toBe(true);
    expect(typeof res.body.data.token).toBe('string');
    expect(res.body.data.token).not.toBe(tokenC);

    // The old session token is now invalid.
    await meWith(t.app, tokenC).expect(401);
    // The current device received a fresh token and stays signed in.
    await meWith(t.app, res.body.data.token).expect(200);

    const query = t.handle.sqlite.prepare(
      'SELECT action FROM audit_logs WHERE CAST(entity_id AS TEXT) = ? AND action = ?',
    ).all([String(adminId), 'auth.logout_all_devices']);
    expect((query as Array<{ action: string }>).length).toBe(1);
  });

  it('revokes sessions when an administrator resets the password', async () => {
    const tokenE = await login(t.app, email, password);
    await meWith(t.app, tokenE).expect(200);

    const res = await request(t.app)
      .post(`/api/v1/admin/admins/${adminId}/reset-password`)
      .set(ADMIN_HEADERS)
      .expect(200);
    password = res.body.data.initial_password as string;

    await meWith(t.app, tokenE).expect(401);
  });

  it('revokes sessions when the account is deactivated', async () => {
    const tokenF = await login(t.app, email, password);
    await meWith(t.app, tokenF).expect(200);

    await request(t.app)
      .patch(`/api/v1/admin/admins/${adminId}`)
      .set(ADMIN_HEADERS)
      .send({ is_active: false })
      .expect(200);

    // Token is revoked even though the middleware would otherwise block the
    // inactive account anyway.
    await meWith(t.app, tokenF).expect(401);
    await request(t.app)
      .post('/api/v1/auth/login')
      .send({ email, password })
      .expect(401);
  });

  it('revokes sessions when the password is reset via the emailed link', async () => {
    await request(t.app)
      .patch(`/api/v1/admin/admins/${adminId}`)
      .set(ADMIN_HEADERS)
      .send({ is_active: true })
      .expect(200);

    const tokenG = await login(t.app, email, password);
    await meWith(t.app, tokenG).expect(200);

    await request(t.app)
      .post('/api/v1/auth/forgot-password')
      .send({ email })
      .expect(200);
    const resetToken = resetEmailFor(email)!;
    expect(resetToken).toBeTruthy();

    const next = 'Revoked-Pass-222!';
    await request(t.app)
      .post('/api/v1/auth/reset-password')
      .send({ token: resetToken, newPassword: next })
      .expect(200);

    // The session issued before the reset is now invalid.
    await meWith(t.app, tokenG).expect(401);
    // Old password is gone; new one works.
    await request(t.app)
      .post('/api/v1/auth/login')
      .send({ email, password })
      .expect(401);
    const fresh = await login(t.app, email, next);
    await meWith(t.app, fresh).expect(200);
  });
});