import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  createTestApp,
  resetAllTables,
  type TestApp,
} from '../helpers/test-app.js';
import { totpCode } from '../../src/shared/utils/totp.js';

const ADMIN_EMAIL = 'admin@birthdaymessaging.com';
const ADMIN_PASSWORD = 'bm-teamhub-dev-admin-password-change-me';

describe('Two-Factor Authentication (TOTP)', () => {
  let t: TestApp;
  let adminToken: string;

  const headers = () => ({ Authorization: `Bearer ${adminToken}` });

  beforeAll(async () => {
    t = await createTestApp();
    await resetAllTables(t.handle);
    await t.handle.sqlite.close();
    t = await createTestApp();

    const login = await request(t.app)
      .post('/api/v1/auth/login')
      .send({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD })
      .expect(200);
    adminToken = login.body.data.token;
  });

  afterAll(async () => {
    await t.handle.sqlite.close();
  });

  it('logs in without MFA when 2FA is not enabled', async () => {
    const res = await request(t.app)
      .post('/api/v1/auth/login')
      .send({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD })
      .expect(200);
    expect(res.body.data.requiresMfa).toBeUndefined();
    expect(res.body.data.user.totpEnabled).toBe(false);
  });

  it('starts 2FA setup with a provisioning URI', async () => {
    const res = await request(t.app)
      .post('/api/v1/auth/mfa/setup')
      .set(headers())
      .expect(200);
    expect(res.body.data.secret).toMatch(/^[A-Z2-7]{32}$/);
    expect(res.body.data.otpauth_url).toMatch(/^otpauth:\/\/totp\//);
    expect(res.body.data.otpauth_url).toContain('secret=' + res.body.data.secret);
  });

  it('rejects enabling with a wrong code', async () => {
    const res = await request(t.app)
      .post('/api/v1/auth/mfa/enable')
      .set(headers())
      .send({ code: '000000' })
      .expect(400);
    expect(res.body.error.code).toBe('BAD_REQUEST');
  });

  it('enables 2FA with a valid code', async () => {
    const setup = await request(t.app)
      .post('/api/v1/auth/mfa/setup')
      .set(headers())
      .expect(200);
    const code = totpCode(setup.body.data.secret);
    const res = await request(t.app)
      .post('/api/v1/auth/mfa/enable')
      .set(headers())
      .send({ code })
      .expect(200);
    expect(res.body.data.enabled).toBe(true);
  });

  it('requires the security code after 2FA is enabled', async () => {
    const res = await request(t.app)
      .post('/api/v1/auth/login')
      .send({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD })
      .expect(200);
    expect(res.body.data.requiresMfa).toBe(true);
    expect(res.body.data.mfaToken).toBeTruthy();
    expect(res.body.data.user).toBeUndefined();
  });

  it('rejects an invalid security code', async () => {
    const login = await request(t.app)
      .post('/api/v1/auth/login')
      .send({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD })
      .expect(200);
    const res = await request(t.app)
      .post('/api/v1/auth/mfa')
      .send({ mfaToken: login.body.data.mfaToken, code: '000000' })
      .expect(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('rejects an expired security code', async () => {
    const setup = await request(t.app)
      .post('/api/v1/auth/mfa/setup')
      .set(headers())
      .expect(200);
    const secret = setup.body.data.secret as string;
    await request(t.app)
      .post('/api/v1/auth/mfa/enable')
      .set(headers())
      .send({ code: totpCode(secret) })
      .expect(200);

    const login = await request(t.app)
      .post('/api/v1/auth/login')
      .send({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD })
      .expect(200);

    // A code from four windows (2 minutes) in the past is outside the
    // ±1-step drift window and must be rejected.
    const expired = totpCode(secret, Date.now() - 120000);
    const res = await request(t.app)
      .post('/api/v1/auth/mfa')
      .send({ mfaToken: login.body.data.mfaToken, code: expired })
      .expect(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');

    // The same mfa token still accepts a fresh code.
    const fresh = await request(t.app)
      .post('/api/v1/auth/mfa')
      .send({ mfaToken: login.body.data.mfaToken, code: totpCode(secret) })
      .expect(200);
    expect(fresh.body.data.user.email).toBe(ADMIN_EMAIL);
  });

  it('completes login with a valid security code', async () => {
    const setup = await request(t.app)
      .post('/api/v1/auth/mfa/setup')
      .set(headers())
      .expect(200);
    const secret = setup.body.data.secret as string;
    await request(t.app)
      .post('/api/v1/auth/mfa/enable')
      .set(headers())
      .send({ code: totpCode(secret) })
      .expect(200);

    const login = await request(t.app)
      .post('/api/v1/auth/login')
      .send({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD })
      .expect(200);
    expect(login.body.data.requiresMfa).toBe(true);

    const res = await request(t.app)
      .post('/api/v1/auth/mfa')
      .send({ mfaToken: login.body.data.mfaToken, code: totpCode(secret) })
      .expect(200);
    expect(res.body.data.user.email).toBe(ADMIN_EMAIL);
    expect(res.body.data.user.totpEnabled).toBe(true);
    expect(res.body.data.token.split('.')).toHaveLength(2);

    // The issued session works.
    const me = await request(t.app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${res.body.data.token}`)
      .expect(200);
    expect(me.body.data.user.email).toBe(ADMIN_EMAIL);
  });

  it('rejects a second-factor token that has no mfa claim', async () => {
    const setup = await request(t.app)
      .post('/api/v1/auth/mfa/setup')
      .set(headers())
      .expect(200);
    const secret = setup.body.data.secret as string;
    const res = await request(t.app)
      .post('/api/v1/auth/mfa')
      .send({ mfaToken: 'not-a-token', code: totpCode(secret) })
      .expect(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('disables 2FA with password and a valid code', async () => {
    const setup = await request(t.app)
      .post('/api/v1/auth/mfa/setup')
      .set(headers())
      .expect(200);
    const secret = setup.body.data.secret as string;
    await request(t.app)
      .post('/api/v1/auth/mfa/enable')
      .set(headers())
      .send({ code: totpCode(secret) })
      .expect(200);

    const res = await request(t.app)
      .post('/api/v1/auth/mfa/disable')
      .set(headers())
      .send({ currentPassword: ADMIN_PASSWORD, code: totpCode(secret) })
      .expect(200);
    expect(res.body.data.disabled).toBe(true);

    const login = await request(t.app)
      .post('/api/v1/auth/login')
      .send({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD })
      .expect(200);
    expect(login.body.data.requiresMfa).toBeUndefined();
  });

  it('cannot disable 2FA with a wrong password', async () => {
    const setup = await request(t.app)
      .post('/api/v1/auth/mfa/setup')
      .set(headers())
      .expect(200);
    const secret = setup.body.data.secret as string;
    await request(t.app)
      .post('/api/v1/auth/mfa/enable')
      .set(headers())
      .send({ code: totpCode(secret) })
      .expect(200);

    await request(t.app)
      .post('/api/v1/auth/mfa/disable')
      .set(headers())
      .send({ currentPassword: 'wrong-password', code: totpCode(secret) })
      .expect(401);

    // Still enabled.
    const login = await request(t.app)
      .post('/api/v1/auth/login')
      .send({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD })
      .expect(200);
    expect(login.body.data.requiresMfa).toBe(true);
  });

  it('audits the mfa lifecycle', async () => {
    const queryResult = t.handle.sqlite.prepare(
      'SELECT DISTINCT action FROM audit_logs',
    ).all();
    const actions = (queryResult as Array<{ action: string }>).map(
      (r) => r.action,
    );
    expect(actions).toContain('auth.login.mfa_pending');
    expect(actions).toContain('auth.mfa.failed');
    expect(actions).toContain('auth.mfa.enabled');
    expect(actions).toContain('auth.mfa.disabled');
  });
});