/** Roles an administrator account may hold. */
export const ADMIN_ROLES = ['admin', 'editor', 'viewer'] as const;

export type AdminRole = (typeof ADMIN_ROLES)[number];

/** Session lifetime for administrator login tokens. */
export const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

/** Short lifetime for the one-time second-factor (TOTP) login token. */
export const MFA_TOKEN_TTL_MS = 5 * 60 * 1000;

/** Short lifetime for email-change confirmation tokens. */
export const EMAIL_CONFIRM_TTL_MS = 24 * 60 * 60 * 1000;

/** Short lifetime for password reset tokens (single-use, emailed link). */
export const PASSWORD_RESET_TTL_MS = 60 * 60 * 1000;

/** Token subject claims used to keep one-time tokens purpose-specific. */
export const TOKEN_CLAIMS = {
  MFA: 'mfa',
  EMAIL_CONFIRM: 'email-confirm',
} as const;

export const ADMIN_ENTITY_TYPE = 'admin';

/** Issuer label embedded in the otpauth:// provisioning URI. */
export const TOTP_ISSUER = 'BM TeamHub';