import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

/**
 * Minimal stateless HMAC-SHA256 signed token (JWT-like, no external deps).
 * Format: `<base64url(payload)>.<base64url(signature)>`
 *
 * The payload is not encrypted (only integrity-protected); it carries the
 * administrator id and expiry. Authorization is always re-derived from the
 * database on every request, so tokens are effectively revocable by
 * deactivating the account or rotating ADMIN_API_KEY.
 */
export interface TokenPayload {
  sub: string | number;
  iat: number;
  exp: number;
  /** Purpose-specific claim so a token can only be used for its intended flow. */
  claim?: 'mfa' | 'email-confirm';
  /** Email staged in a confirmation token. */
  email?: string;
  /**
   * Session token version (see admin_users.token_version). When present the
   * middleware rejects the token if it no longer matches the account's current
   * version, enabling instant revocation of previously issued sessions.
   */
  ver?: number;
}

function base64UrlEncode(input: string): string {
  return Buffer.from(input, 'utf-8').toString('base64url');
}

function base64UrlDecode(input: string): string {
  return Buffer.from(input, 'base64url').toString('utf-8');
}

function sign(data: string, secret: string): string {
  return createHmac('sha256', secret).update(data).digest('base64url');
}

export function createToken(payload: TokenPayload, secret: string): string {
  const body = base64UrlEncode(JSON.stringify(payload));
  return `${body}.${sign(body, secret)}`;
}

/** Opaque random token (for DB-tracked flows like password reset). */
export function createRandomToken(): string {
  return randomBytes(32).toString('base64url');
}

/**
 * Deterministic SHA-256 hash of a random token. Only the hash is persisted
 * (for lookups + single-use tracking); the plaintext lives only in the
 * emailed link.
 */
export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

/** Verifies a token's signature and expiry. Returns the payload or null. */
export function verifyToken(token: string, secret: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) {
    return null;
  }
  const body = parts[0];
  const signature = parts[1];
  if (!body || !signature) {
    return null;
  }
  const expected = sign(body, secret);
  const received = Buffer.from(signature);
  const expectedBuf = Buffer.from(expected);
  if (
    received.length !== expectedBuf.length ||
    !timingSafeEqual(received, expectedBuf)
  ) {
    return null;
  }

  try {
    const payload = JSON.parse(base64UrlDecode(body)) as TokenPayload;
    if ((typeof payload.sub !== 'number' && typeof payload.sub !== 'string') || typeof payload.exp !== 'number') {
      return null;
    }
    if (payload.exp <= Math.floor(Date.now() / 1000)) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}