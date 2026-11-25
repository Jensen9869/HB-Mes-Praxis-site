import { describe, expect, it } from 'vitest';
import {
  hashPassword,
  verifyPassword,
  generateInitialPassword,
} from '../../src/shared/utils/password.js';

describe('password hashing', () => {
  it('hashes passwords with scrypt and verifies them', async () => {
    const hash = await hashPassword('Pa$$wor@123!');
    expect(hash).toMatch(/^scrypt\$/);
    expect(hash).not.toContain('Pa$$wor@123!');
    await expect(verifyPassword('Pa$$wor@123!', hash)).resolves.toBe(true);
    await expect(verifyPassword('wrong-password', hash)).resolves.toBe(false);
  });

  it('produces unique salts (same password hashes differently)', async () => {
    const a = await hashPassword('same-password');
    const b = await hashPassword('same-password');
    expect(a).not.toBe(b);
  });

  it('rejects malformed stored hashes', async () => {
    await expect(verifyPassword('x', 'not-a-hash')).resolves.toBe(false);
    await expect(verifyPassword('x', 'bcrypt$whatever')).resolves.toBe(false);
  });
});

describe('initial password generation', () => {
  it('generates strong unique initial passwords', () => {
    const a = generateInitialPassword();
    const b = generateInitialPassword();
    expect(a).not.toBe(b);
    expect(a.length).toBeGreaterThanOrEqual(12);
    expect(b.length).toBeGreaterThanOrEqual(12);
  });

  it('generated passwords pass scrypt verification', async () => {
    const initial = generateInitialPassword();
    const hash = await hashPassword(initial);
    await expect(verifyPassword(initial, hash)).resolves.toBe(true);
  });
});