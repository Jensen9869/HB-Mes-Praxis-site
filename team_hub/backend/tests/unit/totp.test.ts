import { describe, expect, it } from 'vitest';
import {
  generateTotpSecret,
  otpauthUrl,
  totpCode,
  verifyTotp,
} from '../../src/shared/utils/totp.js';

// RFC 6238 test vectors (ASCII secret "12345678901234567890", SHA1).
const RFC_SECRET = 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ';
const SECONDS = 1000;

describe('TOTP (RFC 6238)', () => {
  it('matches the RFC test vectors', () => {
    expect(totpCode(RFC_SECRET, 59 * SECONDS)).toBe('287082');
    expect(totpCode(RFC_SECRET, 1111111109 * SECONDS)).toBe('081804');
    expect(totpCode(RFC_SECRET, 1111111111 * SECONDS)).toBe('050471');
    expect(totpCode(RFC_SECRET, 1234567890 * SECONDS)).toBe('005924');
    expect(totpCode(RFC_SECRET, 2000000000 * SECONDS)).toBe('279037');
    expect(totpCode(RFC_SECRET, 20000000000 * SECONDS)).toBe('353130');
  });

  it('verifies codes allowing one time-step of drift', () => {
    const secret = generateTotpSecret();
    const now = Date.now();
    const code = totpCode(secret, now);
    expect(verifyTotp(secret, code, now)).toBe(true);
    expect(verifyTotp(secret, code, now + 30000)).toBe(true);
    expect(verifyTotp(secret, code, now - 30000)).toBe(true);
    expect(verifyTotp(secret, '000000', now)).toBe(false);
    expect(verifyTotp(secret, '12345', now)).toBe(false);
    expect(verifyTotp(secret, 'abcdef', now)).toBe(false);
  });

  it('generates secrets that decode to 20 bytes (base32)', () => {
    const secret = generateTotpSecret();
    expect(secret).toMatch(/^[A-Z2-7]{32}$/);
    expect(verifyTotp(secret, totpCode(secret))).toBe(true);
  });

  it('builds an otpauth provisioning URI', () => {
    const url = otpauthUrl(RFC_SECRET, 'admin@birthdaymessaging.com');
    expect(url).toMatch(/^otpauth:\/\/totp\//);
    expect(url).toContain('secret=' + RFC_SECRET);
    expect(url).toContain('issuer=BM+TeamHub');
    expect(url).toContain('algorithm=SHA1');
    expect(url).toContain('digits=6');
    expect(url).toContain('period=30');
  });
});