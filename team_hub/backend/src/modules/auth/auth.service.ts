import { eq } from 'drizzle-orm';
import type { DbClient } from '../../database/client.js';
import { adminUsers } from '../../database/schema/index.js';
import { getEnv } from '../../config/env.js';
import { AppError, ErrorCodes } from '../../shared/errors/index.js';
import { HttpStatus } from '../../shared/constants/http-status.js';
import {
  createRandomToken,
  createToken,
  hashToken,
  verifyToken,
  type TokenPayload,
} from '../../shared/utils/token.js';
import { verifyPassword, hashPassword } from '../../shared/utils/password.js';
import {
  generateTotpSecret,
  otpauthUrl,
  verifyTotp,
} from '../../shared/utils/totp.js';
import {
  ADMIN_ROLES,
  ADMIN_ENTITY_TYPE,
  MFA_TOKEN_TTL_MS,
  PASSWORD_RESET_TTL_MS,
  SESSION_TTL_MS,
  TOKEN_CLAIMS,
  type AdminRole,
} from '../../shared/constants/auth.js';
import { getLogger } from '../../shared/utils/logger.js';
import {
  buildPasswordChangedEmail,
  buildPasswordResetEmail,
  buildPasswordResetLink,
  type EmailService,
} from '../../shared/utils/email.js';
import type { AuditLogger } from '../../shared/utils/audit.js';
import type { AuthContext } from '../../middleware/authorization.middleware.js';
import type {
  AuthUser,
  AuthResponse,
  MfaRequiredResponse,
} from './auth.schemas.js';

export interface RequestMeta {
  ip?: string;
  userAgent?: string;
}

function toRole(role: string): AdminRole {
  return ADMIN_ROLES.includes(role as AdminRole) ? (role as AdminRole) : 'admin';
}

const logger = getLogger();

export function createAuthService(
  db: DbClient,
  audit: AuditLogger,
  email: EmailService,
) {
  function buildUser(admin: {
    id: number;
    email: string;
    firstName: string;
    lastName: string;
    role: string;
    mustChangePassword: boolean;
    totpEnabled: boolean;
  }): AuthUser {
    return {
      id: String(admin.id),
      email: admin.email,
      name: `${admin.firstName} ${admin.lastName}`.trim() || 'Administrator',
      role: toRole(admin.role),
      mustChangePassword: admin.mustChangePassword,
      totpEnabled: admin.totpEnabled,
    };
  }

  function issueToken(adminId: string | number, tokenVersion: number): string {
    const now = Math.floor(Date.now() / 1000);
    return createToken(
      {
        sub: adminId,
        iat: now,
        exp: now + SESSION_TTL_MS / 1000,
        ver: tokenVersion,
      },
      getEnv().ADMIN_API_KEY,
    );
  }

  function issueMfaToken(adminId: string | number): string {
    const now = Math.floor(Date.now() / 1000);
    return createToken(
      {
        sub: adminId,
        iat: now,
        exp: now + MFA_TOKEN_TTL_MS / 1000,
        claim: TOKEN_CLAIMS.MFA,
      },
      getEnv().ADMIN_API_KEY,
    );
  }

  async function login(
    email: string,
    password: string,
    meta: RequestMeta = {},
  ): Promise<AuthResponse | MfaRequiredResponse> {
    const normalized = email.trim().toLowerCase();
    const rows = await db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.email, normalized))
      .limit(1);
    const admin = rows[0];

    const passwordOk = admin
      ? await verifyPassword(password, admin.passwordHash)
      : false;

    if (!admin || !passwordOk || !admin.isActive) {
      await audit.log({
        actorId: null,
        action: 'auth.login.failed',
        entityType: 'admin',
        entityId: normalized,
        success: false,
        ip: meta.ip ?? null,
        userAgent: meta.userAgent ?? null,
        metadata: {
          reason: admin ? 'invalid_password_or_inactive' : 'unknown_email',
        },
      });
      throw new AppError(
        'Invalid credentials.',
        HttpStatus.UNAUTHORIZED,
        ErrorCodes.UNAUTHORIZED,
      );
    }

    if (admin.totpEnabled && admin.totpSecret) {
      await audit.log({
        actorId: admin.email,
        action: 'auth.login.mfa_pending',
        entityType: ADMIN_ENTITY_TYPE,
        entityId: admin.id,
        success: true,
        ip: meta.ip ?? null,
        userAgent: meta.userAgent ?? null,
      });
      return {
        requiresMfa: true,
        mfaToken: issueMfaToken(admin.id),
        expiresAt: new Date(Date.now() + MFA_TOKEN_TTL_MS).toISOString(),
      };
    }

    await audit.log({
      actorId: admin.email,
      action: 'auth.login.success',
      entityType: ADMIN_ENTITY_TYPE,
      entityId: admin.id,
      success: true,
      ip: meta.ip ?? null,
      userAgent: meta.userAgent ?? null,
    });

    await db
      .update(adminUsers)
      .set({ lastLoginAt: new Date().toISOString() })
      .where(eq(adminUsers.id, admin.id));

    return {
      user: buildUser(admin),
      token: issueToken(admin.id, admin.tokenVersion),
      expiresAt: new Date(Date.now() + SESSION_TTL_MS).toISOString(),
    };
  }

  /** Completes a password-authenticated login with the TOTP code. */
  async function verifyMfa(
    mfaToken: string,
    code: string,
    meta: RequestMeta = {},
  ): Promise<AuthResponse> {
    const payload = verifyToken(mfaToken, getEnv().ADMIN_API_KEY);
    if (!payload || payload.claim !== TOKEN_CLAIMS.MFA) {
      throw new AppError(
        'Invalid or expired second-factor session.',
        HttpStatus.UNAUTHORIZED,
        ErrorCodes.UNAUTHORIZED,
      );
    }

    const rows = await db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.id, payload.sub))
      .limit(1);
    const admin = rows[0];
    if (!admin || !admin.isActive || !admin.totpEnabled || !admin.totpSecret) {
      throw new AppError(
        'Invalid or expired second-factor session.',
        HttpStatus.UNAUTHORIZED,
        ErrorCodes.UNAUTHORIZED,
      );
    }

    const codeOk = verifyTotp(admin.totpSecret, code);
    if (!codeOk) {
      await audit.log({
        actorId: admin.email,
        action: 'auth.mfa.failed',
        entityType: ADMIN_ENTITY_TYPE,
        entityId: admin.id,
        success: false,
        ip: meta.ip ?? null,
        userAgent: meta.userAgent ?? null,
      });
      throw new AppError(
        'The security code is invalid or has expired.',
        HttpStatus.UNAUTHORIZED,
        ErrorCodes.UNAUTHORIZED,
      );
    }

    await audit.log({
      actorId: admin.email,
      action: 'auth.login.success',
      entityType: ADMIN_ENTITY_TYPE,
      entityId: admin.id,
      success: true,
      ip: meta.ip ?? null,
      userAgent: meta.userAgent ?? null,
      metadata: { mfa: true },
    });

    await db
      .update(adminUsers)
      .set({ lastLoginAt: new Date().toISOString() })
      .where(eq(adminUsers.id, admin.id));

    return {
      user: buildUser(admin),
      token: issueToken(admin.id, admin.tokenVersion),
      expiresAt: new Date(Date.now() + SESSION_TTL_MS).toISOString(),
    };
  }

  /** Resolves the authenticated admin from the request context. */
  async function me(auth: AuthContext): Promise<AuthUser> {
    const rows = await db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.id, auth.adminId))
      .limit(1);
    const admin = rows[0];
    if (!admin || !admin.isActive) {
      throw new AppError(
        'Invalid token.',
        HttpStatus.UNAUTHORIZED,
        ErrorCodes.UNAUTHORIZED,
      );
    }
    return buildUser(admin);
  }

  async function changePassword(
    auth: AuthContext,
    currentPassword: string,
    newPassword: string,
    meta: RequestMeta = {},
  ): Promise<{ changed: boolean; token: string; expiresAt: string }> {
    const rows = await db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.id, auth.adminId))
      .limit(1);
    const admin = rows[0];
    if (!admin) {
      throw new AppError('Administrator not found.', 404, ErrorCodes.NOT_FOUND);
    }

    const currentOk = await verifyPassword(currentPassword, admin.passwordHash);
    if (!currentOk) {
      await audit.log({
        actorId: admin.email,
        action: 'auth.password_change.failed',
        entityType: ADMIN_ENTITY_TYPE,
        entityId: admin.id,
        success: false,
        ip: meta.ip ?? null,
        userAgent: meta.userAgent ?? null,
      });
      throw new AppError(
        'The current password is incorrect.',
        HttpStatus.UNAUTHORIZED,
        ErrorCodes.UNAUTHORIZED,
      );
    }

    if (newPassword === currentPassword) {
      throw new AppError(
        'The new password must be different from the current password.',
        HttpStatus.BAD_REQUEST,
        ErrorCodes.BAD_REQUEST,
      );
    }

    const passwordHash = await hashPassword(newPassword);
    // Bumping the token version invalidates every previously issued session
    // token. A fresh token is reissued for the current device so the admin
    // stays signed in here while all other sessions are revoked.
    const tokenVersion = admin.tokenVersion + 1;
    await db
      .update(adminUsers)
      .set({ passwordHash, mustChangePassword: false, tokenVersion })
      .where(eq(adminUsers.id, admin.id));

    await audit.log({
      actorId: admin.email,
      action: 'auth.password_changed',
      entityType: ADMIN_ENTITY_TYPE,
      entityId: admin.id,
      success: true,
      ip: meta.ip ?? null,
      userAgent: meta.userAgent ?? null,
    });

    // Security notification (never includes the password). Best-effort: an
    // SMTP failure is logged and never breaks the password change itself.
    try {
      await email.send(
        buildPasswordChangedEmail(admin.email, `${admin.firstName} ${admin.lastName}`.trim(), meta),
      );
    } catch (err) {
      logger.error(
        { err, to: admin.email },
        'Failed to send password-change notification email',
      );
    }

    return {
      changed: true,
      token: issueToken(admin.id, tokenVersion),
      expiresAt: new Date(Date.now() + SESSION_TTL_MS).toISOString(),
    };
  }

  /**
   * Starts a password reset. Always resolves successfully with the same shape
   * so callers cannot tell whether an address exists (anti-enumeration). A
   * time-limited, single-use reset link is emailed only to real, active
   * accounts; the token is stored hashed in the database.
   */
  async function requestPasswordReset(
    emailAddress: string,
    meta: RequestMeta = {},
  ): Promise<{ requested: true }> {
    const normalized = emailAddress.trim().toLowerCase();
    const rows = await db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.email, normalized))
      .limit(1);
    const admin = rows[0];

    if (!admin || !admin.isActive) {
      await audit.log({
        actorId: null,
        action: 'auth.password_reset_requested',
        entityType: ADMIN_ENTITY_TYPE,
        entityId: normalized,
        success: false,
        ip: meta.ip ?? null,
        userAgent: meta.userAgent ?? null,
        metadata: { reason: admin ? 'inactive' : 'unknown_email' },
      });
      return { requested: true };
    }

    const resetToken = createRandomToken();
    const resetTokenHash = hashToken(resetToken);
    const expiresAt = new Date(Date.now() + PASSWORD_RESET_TTL_MS).toISOString();
    await db
      .update(adminUsers)
      .set({ resetTokenHash, resetTokenExpiresAt: expiresAt })
      .where(eq(adminUsers.id, admin.id));

    // Best-effort delivery: an SMTP failure must not surface to the caller
    // (the response stays identical for every address).
    try {
      await email.send(
        buildPasswordResetEmail(
          admin.email,
          `${admin.firstName} ${admin.lastName}`.trim(),
          buildPasswordResetLink(resetToken, admin.email),
        ),
      );
    } catch (err) {
      logger.error(
        { err, to: admin.email },
        'Failed to send password reset email',
      );
    }

    await audit.log({
      actorId: null,
      action: 'auth.password_reset_requested',
      entityType: ADMIN_ENTITY_TYPE,
      entityId: admin.id,
      success: true,
      ip: meta.ip ?? null,
      userAgent: meta.userAgent ?? null,
    });

    return { requested: true };
  }

  /**
   * Applies a password reset using the emailed token. The stored token is a
   * SHA-256 hash and is nulled on first use, making the link single-use.
   */
  async function resetPassword(
    token: string,
    newPassword: string,
    meta: RequestMeta = {},
  ): Promise<{ reset: true }> {
    const resetTokenHash = hashToken(token);
    const now = new Date();
    const rows = await db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.resetTokenHash, resetTokenHash))
      .limit(1);
    const admin = rows[0];

    const valid =
      admin &&
      admin.isActive &&
      admin.resetTokenExpiresAt !== null &&
      new Date(admin.resetTokenExpiresAt).getTime() > now.getTime();

    if (!valid || !admin) {
      throw new AppError(
        'This password reset link is invalid or has expired.',
        HttpStatus.BAD_REQUEST,
        ErrorCodes.BAD_REQUEST,
      );
    }

    const passwordHash = await hashPassword(newPassword);
    await db
      .update(adminUsers)
      .set({
        passwordHash,
        mustChangePassword: false,
        resetTokenHash: null,
        resetTokenExpiresAt: null,
        // Invalidate every previously issued session token.
        tokenVersion: admin.tokenVersion + 1,
      })
      .where(eq(adminUsers.id, admin.id));

    await audit.log({
      actorId: admin.email,
      action: 'auth.password_reset',
      entityType: ADMIN_ENTITY_TYPE,
      entityId: admin.id,
      success: true,
      ip: meta.ip ?? null,
      userAgent: meta.userAgent ?? null,
    });

    return { reset: true };
  }

  /**
   * Revokes every previously issued session token by bumping the account's
   * token version, then reissues a fresh token for the current device so the
   * admin stays signed in here while all other sessions are logged out.
   */
  async function logoutAllDevices(
    auth: AuthContext,
    meta: RequestMeta = {},
  ): Promise<{ loggedOutAllDevices: true; token: string; expiresAt: string }> {
    const rows = await db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.id, auth.adminId))
      .limit(1);
    const admin = rows[0];
    if (!admin || !admin.isActive) {
      throw new AppError('Administrator not found.', 404, ErrorCodes.NOT_FOUND);
    }

    const tokenVersion = admin.tokenVersion + 1;
    await db
      .update(adminUsers)
      .set({ tokenVersion })
      .where(eq(adminUsers.id, admin.id));

    await audit.log({
      actorId: admin.email,
      action: 'auth.logout_all_devices',
      entityType: ADMIN_ENTITY_TYPE,
      entityId: admin.id,
      success: true,
      ip: meta.ip ?? null,
      userAgent: meta.userAgent ?? null,
    });

    return {
      loggedOutAllDevices: true,
      token: issueToken(admin.id, tokenVersion),
      expiresAt: new Date(Date.now() + SESSION_TTL_MS).toISOString(),
    };
  }

  /** Starts two-factor enrolment; returns the secret provisioning URI. */
  async function setupMfa(
    auth: AuthContext,
  ): Promise<{ secret: string; otpauth_url: string }> {
    const secret = generateTotpSecret();
    await db
      .update(adminUsers)
      .set({ totpSecret: secret, totpEnabled: false })
      .where(eq(adminUsers.id, auth.adminId));
    return { secret, otpauth_url: otpauthUrl(secret, auth.email) };
  }

  /** Confirms enrolment by verifying a live code, then enables 2FA. */
  async function enableMfa(
    auth: AuthContext,
    code: string,
    meta: RequestMeta = {},
  ): Promise<{ enabled: boolean }> {
    const rows = await db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.id, auth.adminId))
      .limit(1);
    const admin = rows[0];
    if (!admin || !admin.totpSecret) {
      throw new AppError(
        'Two-factor setup has not been started.',
        HttpStatus.BAD_REQUEST,
        ErrorCodes.BAD_REQUEST,
      );
    }
    if (!verifyTotp(admin.totpSecret, code)) {
      throw new AppError(
        'The security code is invalid. Try again.',
        HttpStatus.BAD_REQUEST,
        ErrorCodes.BAD_REQUEST,
      );
    }

    await db
      .update(adminUsers)
      .set({ totpEnabled: true })
      .where(eq(adminUsers.id, auth.adminId));

    await audit.log({
      actorId: admin.email,
      action: 'auth.mfa.enabled',
      entityType: ADMIN_ENTITY_TYPE,
      entityId: admin.id,
      success: true,
      ip: meta.ip ?? null,
      userAgent: meta.userAgent ?? null,
    });

    return { enabled: true };
  }

  /** Disables 2FA after verifying the current password and a live code. */
  async function disableMfa(
    auth: AuthContext,
    currentPassword: string,
    code: string,
    meta: RequestMeta = {},
  ): Promise<{ disabled: boolean }> {
    const rows = await db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.id, auth.adminId))
      .limit(1);
    const admin = rows[0];
    if (!admin) {
      throw new AppError('Administrator not found.', 404, ErrorCodes.NOT_FOUND);
    }

    const passwordOk = await verifyPassword(currentPassword, admin.passwordHash);
    if (!passwordOk) {
      throw new AppError(
        'The current password is incorrect.',
        HttpStatus.UNAUTHORIZED,
        ErrorCodes.UNAUTHORIZED,
      );
    }

    if (admin.totpEnabled && admin.totpSecret && !verifyTotp(admin.totpSecret, code)) {
      throw new AppError(
        'The security code is invalid. Try again.',
        HttpStatus.BAD_REQUEST,
        ErrorCodes.BAD_REQUEST,
      );
    }

    await db
      .update(adminUsers)
      .set({ totpSecret: null, totpEnabled: false })
      .where(eq(adminUsers.id, auth.adminId));

    await audit.log({
      actorId: admin.email,
      action: 'auth.mfa.disabled',
      entityType: ADMIN_ENTITY_TYPE,
      entityId: admin.id,
      success: true,
      ip: meta.ip ?? null,
      userAgent: meta.userAgent ?? null,
    });

    return { disabled: true };
  }

  /** Applies a staged email change once its signed token is confirmed. */
  async function confirmEmail(
    auth: AuthContext,
    token: string,
    meta: RequestMeta = {},
  ): Promise<AuthUser> {
    const payload = verifyToken(token, getEnv().ADMIN_API_KEY);
    if (
      !payload ||
      payload.claim !== TOKEN_CLAIMS.EMAIL_CONFIRM ||
      payload.sub !== auth.adminId ||
      !payload.email
    ) {
      throw new AppError(
        'Invalid or expired email confirmation token.',
        HttpStatus.BAD_REQUEST,
        ErrorCodes.BAD_REQUEST,
      );
    }

    const rows = await db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.id, payload.sub))
      .limit(1);
    const admin = rows[0];
    if (!admin || !admin.isActive) {
      throw new AppError('Administrator not found.', 404, ErrorCodes.NOT_FOUND);
    }

    const newEmail = payload.email.toLowerCase();
    if (admin.pendingEmail !== newEmail) {
      throw new AppError(
        'This confirmation token is no longer valid.',
        HttpStatus.BAD_REQUEST,
        ErrorCodes.BAD_REQUEST,
      );
    }

    await db
      .update(adminUsers)
      .set({ email: newEmail, pendingEmail: null })
      .where(eq(adminUsers.id, admin.id));

    await audit.log({
      actorId: admin.email,
      action: 'admin.email_changed',
      entityType: ADMIN_ENTITY_TYPE,
      entityId: admin.id,
      success: true,
      ip: meta.ip ?? null,
      userAgent: meta.userAgent ?? null,
      metadata: { new_email: newEmail },
    });

    return buildUser({ ...admin, email: newEmail });
  }

  function logout(): { loggedOut: boolean } {
    return { loggedOut: true };
  }

  /** Resolves the admin id from a signed token (used by tests/helpers). */
  function resolveTokenSubject(token: string): number | null {
    const payload = verifyToken(token, getEnv().ADMIN_API_KEY);
    return payload?.sub ?? null;
  }

  return {
    login,
    verifyMfa,
    me,
    changePassword,
    requestPasswordReset,
    resetPassword,
    logoutAllDevices,
    setupMfa,
    enableMfa,
    disableMfa,
    confirmEmail,
    logout,
    resolveTokenSubject,
    buildUser,
  };
}

export type AuthService = ReturnType<typeof createAuthService>;

// Re-exported so the controller can type token payloads if needed.
export type { TokenPayload };