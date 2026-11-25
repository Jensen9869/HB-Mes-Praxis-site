import { randomBytes, scrypt as scryptCb, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

interface ScryptOptions {
  N?: number;
  r?: number;
  p?: number;
}

type ScryptAsync = (
  password: string,
  salt: Buffer,
  keylen: number,
  options?: ScryptOptions,
) => Promise<Buffer>;

const scrypt = promisify(scryptCb) as ScryptAsync;

const KEY_LENGTH = 64;
const SALT_LENGTH = 16;

/** scrypt parameters (OWASP-recommended baseline for interactive logins). */
const SCRYPT_N = 16384;
const SCRYPT_R = 8;
const SCRYPT_P = 1;

/**
 * Hashes a password with scrypt using a per-user random salt.
 * Stored format: `scrypt$N$r$p$<saltHex>$<hashHex>`
 */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(SALT_LENGTH);
  const derived = await scrypt(password, salt, KEY_LENGTH, {
    N: SCRYPT_N,
    r: SCRYPT_R,
    p: SCRYPT_P,
  });
  return [
    'scrypt',
    SCRYPT_N,
    SCRYPT_R,
    SCRYPT_P,
    salt.toString('hex'),
    derived.toString('hex'),
  ].join('$');
}

/** Verifies a plaintext password against a stored scrypt hash. */
export async function verifyPassword(
  password: string,
  stored: string,
): Promise<boolean> {
  const parts = stored.split('$');
  const [scheme, nStr, rStr, pStr, saltHex, hashHex] = parts;
  if (scheme !== 'scrypt' || !saltHex || !hashHex) {
    return false;
  }
  const salt = Buffer.from(saltHex, 'hex');
  const expected = Buffer.from(hashHex, 'hex');
  const derived = await scrypt(password, salt, expected.length, {
    N: Number(nStr),
    r: Number(rStr),
    p: Number(pStr),
  });
  return (
    derived.length === expected.length && timingSafeEqual(derived, expected)
  );
}

const INITIAL_PASSWORD_BYTES = 18;

/**
 * Generates a cryptographically random initial password for new / reset
 * administrator accounts. The plaintext is returned to the acting admin once
 * and is never stored or logged; only its scrypt hash is persisted.
 */
export function generateInitialPassword(): string {
  return randomBytes(INITIAL_PASSWORD_BYTES).toString('base64url');
}