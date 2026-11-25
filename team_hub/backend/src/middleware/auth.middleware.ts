import { timingSafeEqual } from 'node:crypto';
import { eq } from 'drizzle-orm';
import type { RequestHandler } from 'express';
import { getEnv } from '../config/env.js';
import { adminUsers } from '../database/schema/index.js';
import type { DbClient } from '../database/client.js';
import { AppError, ErrorCodes } from '../shared/errors/index.js';
import { HttpStatus } from '../shared/constants/http-status.js';
import { verifyToken, type TokenPayload } from '../shared/utils/token.js';
import { ADMIN_ROLES, type AdminRole } from '../shared/constants/auth.js';

function safeEqual(a: string, b: string): boolean {
  const aBuf = Buffer.from(a);
  const bBuf = Buffer.from(b);
  if (aBuf.length !== bBuf.length) {
    return false;
  }
  return timingSafeEqual(aBuf, bBuf);
}

const PATH_AUTH_ALLOWED_WHEN_CHANGE_REQUIRED = new Set([
  '/api/v1/auth/me',
  '/api/v1/auth/logout',
  '/api/v1/auth/change-password',
]);

function isAllowedWhenChangeRequired(path: string): boolean {
  const basePath = path.split('?')[0];
  return basePath !== undefined && PATH_AUTH_ALLOWED_WHEN_CHANGE_REQUIRED.has(basePath);
}

/**
 * Authenticates administrative requests against the admin_users table.
 *
 * Supports two credential forms:
 *  1. A signed session token issued by `POST /auth/login` (Bearer or
 *     x-api-key header).
 *  2. The raw ADMIN_API_KEY (legacy integrations), which resolves to the
 *     bootstrap administrator account.
 *
 * The resolved administrator is loaded from the database on every request so
 * that deactivation is enforced immediately and the current role is always
 * authoritative. Session tokens embed the account's token version and are
 * rejected when it no longer matches, so password changes, password resets,
 * deactivation, and "log out all devices" revoke previously issued tokens.
 */
export function requireApiKey(db: DbClient): RequestHandler {
  return async (req, res, next) => {
    try {
      const authHeader = req.header('authorization');
      const apiKeyHeader = req.header('x-api-key');

      let providedKey: string | undefined;
      if (authHeader?.startsWith('Bearer ')) {
        providedKey = authHeader.slice('Bearer '.length).trim();
      } else if (apiKeyHeader) {
        providedKey = apiKeyHeader.trim();
      }

      if (!providedKey) {
        throw new AppError(
          'Authentication required. Provide a token via the Authorization or x-api-key header.',
          HttpStatus.UNAUTHORIZED,
          ErrorCodes.UNAUTHORIZED,
        );
      }

      let adminId: string | number;
      let payload: TokenPayload | null = null;
      if (safeEqual(providedKey, getEnv().ADMIN_API_KEY)) {
        // Legacy raw API key → bootstrap administrator.
        const email = getEnv().ADMIN_EMAIL.toLowerCase();
        const rows = await db
          .select()
          .from(adminUsers)
          .where(eq(adminUsers.email, email))
          .limit(1);
        const admin = rows[0];
        if (!admin) {
          throw new AppError(
            'Invalid token.',
            HttpStatus.UNAUTHORIZED,
            ErrorCodes.UNAUTHORIZED,
          );
        }
        adminId = admin.id;
      } else {
        payload = verifyToken(providedKey, getEnv().ADMIN_API_KEY);
        if (!payload) {
          throw new AppError(
            'Invalid token.',
            HttpStatus.UNAUTHORIZED,
            ErrorCodes.UNAUTHORIZED,
          );
        }
        adminId = payload.sub;
      }

      const rows = await db
        .select()
        .from(adminUsers)
        .where(eq(adminUsers.id, adminId))
        .limit(1);
      const admin = rows[0];

      if (!admin) {
        throw new AppError(
          'Invalid token.',
          HttpStatus.UNAUTHORIZED,
          ErrorCodes.UNAUTHORIZED,
        );
      }
      if (!admin.isActive) {
        throw new AppError(
          'Invalid token.',
          HttpStatus.UNAUTHORIZED,
          ErrorCodes.UNAUTHORIZED,
        );
      }

      // Session tokens carry the version they were issued at. A mismatch means
      // the account's tokens were revoked (password change/reset, deactivation,
      // or "log out all devices"). Legacy ADMIN_API_KEY and short-lived flow
      // tokens (MFA / email-confirm) carry no version and are unaffected.
      if (payload?.ver !== undefined && payload.ver !== admin.tokenVersion) {
        throw new AppError(
          'Invalid token.',
          HttpStatus.UNAUTHORIZED,
          ErrorCodes.UNAUTHORIZED,
        );
      }

      const role = ADMIN_ROLES.includes(admin.role as AdminRole)
        ? (admin.role as AdminRole)
        : 'admin';

      if (
        admin.mustChangePassword &&
        !isAllowedWhenChangeRequired(req.originalUrl)
      ) {
        throw new AppError(
          'A password change is required before continuing.',
          HttpStatus.FORBIDDEN,
          ErrorCodes.PASSWORD_CHANGE_REQUIRED,
        );
      }

      res.locals.auth = {
        principal: role,
        method: 'session',
        adminId: admin.id,
        email: admin.email,
        name: `${admin.firstName} ${admin.lastName}`.trim(),
        mustChangePassword: admin.mustChangePassword,
      };
      next();
    } catch (error) {
      next(error);
    }
  };
}