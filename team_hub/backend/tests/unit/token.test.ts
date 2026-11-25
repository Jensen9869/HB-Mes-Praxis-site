import { describe, expect, it } from 'vitest';
import { createToken, verifyToken } from '../../src/shared/utils/token.js';

const SECRET = 'test-secret-key';
const NOW = Math.floor(Date.now() / 1000);

describe('signed session tokens', () => {
  it('signs and verifies a token', () => {
    const token = createToken({ sub: 42, iat: NOW, exp: NOW + 3600 }, SECRET);
    const payload = verifyToken(token, SECRET);
    expect(payload?.sub).toBe(42);
  });

  it('rejects expired tokens', () => {
    const token = createToken({ sub: 1, iat: NOW - 7200, exp: NOW - 3600 }, SECRET);
    expect(verifyToken(token, SECRET)).toBeNull();
  });

  it('rejects tampered tokens', () => {
    const token = createToken({ sub: 1, iat: NOW, exp: NOW + 3600 }, SECRET);
    const [body, sig] = token.split('.');
    expect(verifyToken(`${body}.tampered`, SECRET)).toBeNull();
    const tamperedBody = Buffer.from(
      JSON.stringify({ sub: 999, iat: NOW, exp: NOW + 3600 }),
    ).toString('base64url');
    expect(verifyToken(`${tamperedBody}.${sig}`, SECRET)).toBeNull();
  });

  it('rejects tokens signed with a different secret', () => {
    const token = createToken({ sub: 1, iat: NOW, exp: NOW + 3600 }, SECRET);
    expect(verifyToken(token, 'other-secret')).toBeNull();
  });
});