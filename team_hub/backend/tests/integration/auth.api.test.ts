import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  createTestApp,
  resetAllTables,
  type TestApp,
} from '../helpers/test-app.js';
import { getDeliveredEmails } from '../../src/shared/utils/email.js';

const ADMIN_KEY =
  process.env.ADMIN_API_KEY ?? 'bm-teamhub-dev-admin-key-change-me';
const ADMIN_EMAIL = 'admin@birthdaymessaging.com';
const ADMIN_PASSWORD = 'bm-teamhub-dev-admin-password-change-me';

describe('Auth API', () => {
  let t: TestApp;

  beforeAll(async () => {
    t = await createTestApp();
    await resetAllTables(t.handle);
    await t.handle.sqlite.close();
    // Rebuild so the bootstrap admin is re-seeded after truncation.
    t = await createTestApp();
  });

  afterAll(async () => {
    await t.handle.sqlite.close();
  });

  it('POST /api/v1/auth/login returns a signed token for valid credentials', async () => {
    const res = await request(t.app)
      .post('/api/v1/auth/login')
      .send({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD })
      .expect(200);
    expect(res.body.success).toBe(true);
    expect(typeof res.body.data.token).toBe('string');
    expect(res.body.data.token.split('.')).toHaveLength(2);
    expect(res.body.data.user.email).toBe(ADMIN_EMAIL);
    expect(res.body.data.user.name).toBe('BM Administrator');
    expect(res.body.data.user.role).toBe('admin');
    expect(res.body.data.user.mustChangePassword).toBe(false);
    expect(res.body.data.user.totpEnabled).toBe(false);
    expect(typeof res.body.data.expiresAt).toBe('string');
  });

  it('POST /api/v1/auth/login rejects invalid credentials without revealing account existence', async () => {
    const res = await request(t.app)
      .post('/api/v1/auth/login')
      .send({ email: ADMIN_EMAIL, password: 'wrong-password' })
      .expect(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
    expect(res.body.error.message).toBe('Invalid credentials.');

    const unknown = await request(t.app)
      .post('/api/v1/auth/login')
      .send({ email: 'nobody@birthdaymessaging.com', password: 'whatever' })
      .expect(401);
    expect(unknown.body.error.code).toBe('UNAUTHORIZED');
    expect(unknown.body.error.message).toBe('Invalid credentials.');
  });

  it('POST /api/v1/auth/login validates the body', async () => {
    const res = await request(t.app)
      .post('/api/v1/auth/login')
      .send({ email: 'not-an-email' })
      .expect(422);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('GET /api/v1/auth/me returns the admin user for a valid token', async () => {
    const login = await request(t.app)
      .post('/api/v1/auth/login')
      .send({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD })
      .expect(200);
    const res = await request(t.app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${login.body.data.token}`)
      .expect(200);
    expect(res.body.data.user.role).toBe('admin');
    expect(res.body.data.user.email).toBe(ADMIN_EMAIL);
  });

  it('GET /api/v1/auth/me still accepts the legacy ADMIN_API_KEY', async () => {
    const res = await request(t.app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .expect(200);
    expect(res.body.data.user.role).toBe('admin');
  });

  it('GET /api/v1/auth/me requires a token', async () => {
    const res = await request(t.app).get('/api/v1/auth/me').expect(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('POST /api/v1/auth/change-password updates the password', async () => {
    const login = await request(t.app)
      .post('/api/v1/auth/login')
      .send({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD })
      .expect(200);
    const token = login.body.data.token;

    const beforeCount = getDeliveredEmails().length;
    const res = await request(t.app)
      .post('/api/v1/auth/change-password')
      .set('Authorization', `Bearer ${token}`)
      .send({ currentPassword: ADMIN_PASSWORD, newPassword: 'New-Passw0rd-987!' })
      .expect(200);
    expect(res.body.data.changed).toBe(true);

    // A "password changed" security notification is emailed to the account.
    const [changedEmail] = getDeliveredEmails().slice(beforeCount);
    expect(changedEmail).toBeDefined();
    expect(changedEmail!.to).toBe(ADMIN_EMAIL);
    expect(changedEmail!.subject).toBe('Your BM TeamHub password was changed');
    expect(changedEmail!.text).not.toContain('New-Passw0rd-987!');

    // Old password no longer works, new password does.
    await request(t.app)
      .post('/api/v1/auth/login')
      .send({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD })
      .expect(401);
    await request(t.app)
      .post('/api/v1/auth/login')
      .send({ email: ADMIN_EMAIL, password: 'New-Passw0rd-987!' })
      .expect(200);
  });

  it('POST /api/v1/auth/change-password rejects a wrong current password', async () => {
    const login = await request(t.app)
      .post('/api/v1/auth/login')
      .send({ email: ADMIN_EMAIL, password: 'New-Passw0rd-987!' })
      .expect(200);
    const res = await request(t.app)
      .post('/api/v1/auth/change-password')
      .set('Authorization', `Bearer ${login.body.data.token}`)
      .send({ currentPassword: 'nope', newPassword: 'Another-Pass-123!' })
      .expect(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('POST /api/v1/auth/logout is stateless and always succeeds', async () => {
    const res = await request(t.app).post('/api/v1/auth/logout').expect(200);
    expect(res.body.data.loggedOut).toBe(true);
  });
});