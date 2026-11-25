import { and, eq, ne, or, sql } from 'drizzle-orm';
import type { DbClient } from '../../database/client.js';
import { adminUsers } from '../../database/schema/index.js';
import { AppError, ErrorCodes } from '../../shared/errors/index.js';
import { HttpStatus } from '../../shared/constants/http-status.js';
import { ADMIN_ENTITY_TYPE } from '../../shared/constants/auth.js';
import {
  EMAIL_CONFIRM_TTL_MS,
  TOKEN_CLAIMS,
} from '../../shared/constants/auth.js';
import { getEnv } from '../../config/env.js';
import { hashPassword, generateInitialPassword } from '../../shared/utils/password.js';
import { createToken } from '../../shared/utils/token.js';
import { getLogger } from '../../shared/utils/logger.js';
import {
  buildEmailChangeConfirmationEmail,
  buildEmailConfirmLink,
  buildInitialPasswordEmail,
  type EmailService,
} from '../../shared/utils/email.js';
import type { AuditLogger } from '../../shared/utils/audit.js';
import type { AuthContext } from '../../middleware/authorization.middleware.js';
import type {
  AdminWire,
  AdminWithInitialPassword,
  AdminUpdateResponse,
  CreateAdminInput,
  UpdateAdminInput,
} from './admin.schemas.js';

export interface RequestMeta {
  ip?: string;
  userAgent?: string;
}

function toWire(admin: {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  pendingEmail: string | null;
  role: string;
  isActive: boolean;
  mustChangePassword: boolean;
  totpEnabled: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}): AdminWire {
  return {
    id: admin.id,
    first_name: admin.firstName,
    last_name: admin.lastName,
    email: admin.email,
    pending_email: admin.pendingEmail,
    role: admin.role,
    is_active: admin.isActive,
    must_change_password: admin.mustChangePassword,
    totp_enabled: admin.totpEnabled,
    last_login_at: admin.lastLoginAt,
    created_at: admin.createdAt,
    updated_at: admin.updatedAt,
  };
}

function notFound(): AppError {
  return new AppError('Administrator not found.', 404, ErrorCodes.NOT_FOUND);
}

function emailConflict(): AppError {
  return new AppError(
    'An administrator with this email already exists.',
    HttpStatus.CONFLICT,
    ErrorCodes.CONFLICT,
  );
}

const logger = getLogger();

/** Best-effort delivery: failures are logged and never break the operation. */
async function deliver(
  email: EmailService,
  message: ReturnType<typeof buildInitialPasswordEmail>,
): Promise<boolean> {
  try {
    await email.send(message);
    return true;
  } catch (err) {
    logger.error(
      { err, to: message.to, subject: message.subject },
      'Failed to send email',
    );
    return false;
  }
}

export function createAdminService(
  db: DbClient,
  audit: AuditLogger,
  email: EmailService,
) {
  async function list(): Promise<AdminWire[]> {
    const rows = await db
      .select()
      .from(adminUsers)
      .orderBy(adminUsers.createdAt);
    return rows.map(toWire);
  }

  async function getById(id: number): Promise<AdminWire> {
    const rows = await db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.id, id))
      .limit(1);
    if (!rows[0]) {
      throw notFound();
    }
    return toWire(rows[0]);
  }

  /** True if the email is in use, either as a confirmed or pending address. */
  async function emailInUse(
    email: string,
    excludeId?: number,
  ): Promise<boolean> {
    const normalized = email.trim().toLowerCase();
    const conditions = [
      eq(sql`LOWER(${adminUsers.email})`, normalized),
      eq(sql`LOWER(${adminUsers.pendingEmail})`, normalized),
    ];
    const rows = await db
      .select({ id: adminUsers.id })
      .from(adminUsers)
      .where(
        excludeId
          ? and(or(...conditions), ne(adminUsers.id, excludeId))
          : or(...conditions),
      )
      .limit(1);
    return Boolean(rows[0]);
  }

  async function create(
    input: CreateAdminInput,
    actor: AuthContext,
    meta: RequestMeta = {},
  ): Promise<AdminWithInitialPassword> {
    const newEmail = input.email.trim().toLowerCase();
    if (await emailInUse(newEmail)) {
      throw emailConflict();
    }

    const initialPassword = generateInitialPassword();
    const passwordHash = await hashPassword(initialPassword);
    const inserted = await db
      .insert(adminUsers)
      .values({
        firstName: input.first_name,
        lastName: input.last_name,
        email: newEmail,
        passwordHash,
        role: input.role,
        isActive: true,
        mustChangePassword: true,
      })
      .returning();
    const id = inserted[0]!.id;

    const delivered = await deliver(
      email,
      buildInitialPasswordEmail(newEmail, `${input.first_name} ${input.last_name}`.trim(), initialPassword),
    );

    await audit.log({
      actorId: actor.email,
      action: 'admin.created',
      entityType: ADMIN_ENTITY_TYPE,
      entityId: id,
      success: true,
      ip: meta.ip ?? null,
      userAgent: meta.userAgent ?? null,
      metadata: { email: newEmail, role: input.role, initialPasswordSet: true, emailSent: delivered },
    });

    return { admin: await getById(id), initial_password: initialPassword };
  }

  async function update(
    id: number,
    input: UpdateAdminInput,
    actor: AuthContext,
    meta: RequestMeta = {},
  ): Promise<AdminUpdateResponse> {
    const rows = await db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.id, id))
      .limit(1);
    const existing = rows[0];
    if (!existing) {
      throw notFound();
    }

    const isSelf = existing.id === actor.adminId;

    if (input.email) {
      const normalizedEmail = input.email.trim().toLowerCase();
      if (normalizedEmail === existing.email.toLowerCase()) {
        // No-op when the address is unchanged.
        input = { ...input, email: undefined };
      } else if (await emailInUse(normalizedEmail, id)) {
        throw emailConflict();
      }
    }

    if (isSelf) {
      if (input.is_active === false) {
        throw new AppError(
          'You cannot deactivate your own administrator account.',
          HttpStatus.FORBIDDEN,
          ErrorCodes.FORBIDDEN,
        );
      }
      if (input.role && input.role !== existing.role) {
        throw new AppError(
          'You cannot change your own role.',
          HttpStatus.FORBIDDEN,
          ErrorCodes.FORBIDDEN,
        );
      }
    }

    if (input.is_active === false && existing.role === 'admin') {
      const otherAdmins = await db
        .select({ id: adminUsers.id })
        .from(adminUsers)
        .where(and(eq(adminUsers.role, 'admin'), eq(adminUsers.isActive, true)))
        .limit(2);
      const activeAdmins = otherAdmins.map((a) => a.id);
      const onlyActiveAdmin =
        activeAdmins.length <= 1 && activeAdmins[0] === existing.id;
      if (onlyActiveAdmin) {
        throw new AppError(
          'At least one active administrator with the admin role must remain.',
          HttpStatus.CONFLICT,
          ErrorCodes.CONFLICT,
        );
      }
    }

    // A changed email is staged as pending and applied only once the account
    // owner confirms it with the signed one-time token (see /auth/email/confirm).
    let emailConfirmation: AdminUpdateResponse['email_confirmation'];
    if (input.email) {
      const pendingEmail = input.email.trim().toLowerCase();
      const now = Math.floor(Date.now() / 1000);
      const token = createToken(
        {
          sub: id,
          iat: now,
          exp: now + EMAIL_CONFIRM_TTL_MS / 1000,
          claim: TOKEN_CLAIMS.EMAIL_CONFIRM,
          email: pendingEmail,
        },
        getEnv().ADMIN_API_KEY,
      );
      emailConfirmation = {
        expires_at: new Date(Date.now() + EMAIL_CONFIRM_TTL_MS).toISOString(),
      };
      // With SMTP operational the confirmation link is emailed to the new
      // address and the token is withheld from the response (safer than
      // exposing it over the wire). Offline/dev mode returns the token so the
      // flow stays usable without a mail server.
      let emailSent = false;
      if (email.isOperational()) {
        emailSent = await deliver(
          email,
          buildEmailChangeConfirmationEmail(
            pendingEmail,
            `${existing.firstName} ${existing.lastName}`.trim(),
            buildEmailConfirmLink(token),
          ),
        );
      } else {
        emailConfirmation.token = token;
      }
      await db
        .update(adminUsers)
        .set({ pendingEmail })
        .where(eq(adminUsers.id, id));
      await audit.log({
        actorId: actor.email,
        action: 'admin.email_change_requested',
        entityType: ADMIN_ENTITY_TYPE,
        entityId: id,
        success: true,
        ip: meta.ip ?? null,
        userAgent: meta.userAgent ?? null,
        metadata: { pending_email: pendingEmail, emailSent },
      });
    }

    await db
      .update(adminUsers)
      .set({
        firstName: input.first_name ?? existing.firstName,
        lastName: input.last_name ?? existing.lastName,
        role: input.role ?? existing.role,
        isActive: input.is_active ?? existing.isActive,
        // Deactivation revokes every previously issued session token.
        ...(input.is_active === false
          ? { tokenVersion: existing.tokenVersion + 1 }
          : {}),
      })
      .where(eq(adminUsers.id, id));

    const stateChange = input.is_active !== undefined
      ? input.is_active
        ? 'admin.reactivated'
        : 'admin.deactivated'
      : null;

    if (stateChange) {
      await audit.log({
        actorId: actor.email,
        action: stateChange,
        entityType: ADMIN_ENTITY_TYPE,
        entityId: id,
        success: true,
        ip: meta.ip ?? null,
        userAgent: meta.userAgent ?? null,
      });
    }
    await audit.log({
      actorId: actor.email,
      action: 'admin.updated',
      entityType: ADMIN_ENTITY_TYPE,
      entityId: id,
      success: true,
      ip: meta.ip ?? null,
      userAgent: meta.userAgent ?? null,
      metadata: input,
    });

    return { admin: await getById(id), email_confirmation: emailConfirmation };
  }

  /** Soft-delete: deactivates the account. */
  async function remove(
    id: number,
    actor: AuthContext,
    meta: RequestMeta = {},
  ): Promise<void> {
    const rows = await db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.id, id))
      .limit(1);
    const existing = rows[0];
    if (!existing) {
      throw notFound();
    }
    if (existing.id === actor.adminId) {
      throw new AppError(
        'You cannot deactivate your own administrator account.',
        HttpStatus.FORBIDDEN,
        ErrorCodes.FORBIDDEN,
      );
    }

    await db
      .update(adminUsers)
      .set({ isActive: false, tokenVersion: existing.tokenVersion + 1 })
      .where(eq(adminUsers.id, id));

    await audit.log({
      actorId: actor.email,
      action: 'admin.deactivated',
      entityType: ADMIN_ENTITY_TYPE,
      entityId: id,
      success: true,
      ip: meta.ip ?? null,
      userAgent: meta.userAgent ?? null,
    });
  }

  /** Resets an administrator's password to a fresh random one. */
  async function resetPassword(
    id: number,
    actor: AuthContext,
    meta: RequestMeta = {},
  ): Promise<AdminWithInitialPassword> {
    const rows = await db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.id, id))
      .limit(1);
    const existing = rows[0];
    if (!existing) {
      throw notFound();
    }

    const initialPassword = generateInitialPassword();
    const passwordHash = await hashPassword(initialPassword);
    await db
      .update(adminUsers)
      .set({
        passwordHash,
        mustChangePassword: true,
        // Invalidate every previously issued session token for this account.
        tokenVersion: existing.tokenVersion + 1,
      })
      .where(eq(adminUsers.id, id));

    const delivered = await deliver(
      email,
      buildInitialPasswordEmail(
        existing.email,
        `${existing.firstName} ${existing.lastName}`.trim(),
        initialPassword,
      ),
    );

    await audit.log({
      actorId: actor.email,
      action: 'admin.password_reset',
      entityType: ADMIN_ENTITY_TYPE,
      entityId: id,
      success: true,
      ip: meta.ip ?? null,
      userAgent: meta.userAgent ?? null,
      metadata: { initialPasswordSet: true, emailSent: delivered },
    });

    return { admin: await getById(id), initial_password: initialPassword };
  }

  return { list, getById, create, update, remove, resetPassword };
}

export type AdminService = ReturnType<typeof createAdminService>;