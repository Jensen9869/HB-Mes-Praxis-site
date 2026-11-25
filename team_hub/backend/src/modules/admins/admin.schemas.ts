import { z } from 'zod';
import { ADMIN_ROLES } from '../../shared/constants/auth.js';

export const adminRoleSchema = z.enum(ADMIN_ROLES);

export const createAdminSchema = z.object({
  first_name: z.string().min(1).max(100),
  last_name: z.string().max(100).default(''),
  email: z.string().email(),
  role: adminRoleSchema.default('admin'),
});

export const updateAdminSchema = z.object({
  first_name: z.string().min(1).max(100).optional(),
  last_name: z.string().max(100).optional(),
  email: z.string().email().optional(),
  role: adminRoleSchema.optional(),
  is_active: z.boolean().optional(),
});

export const adminIdParamsSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const emailConfirmSchema = z.object({
  token: z.string().min(1),
});

export type CreateAdminInput = z.infer<typeof createAdminSchema>;
export type UpdateAdminInput = z.infer<typeof updateAdminSchema>;
export type EmailConfirmInput = z.infer<typeof emailConfirmSchema>;

export interface AdminWire {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  pending_email: string | null;
  role: string;
  is_active: boolean;
  must_change_password: boolean;
  totp_enabled: boolean;
  last_login_at: string | null;
  created_at: string;
  updated_at: string;
}

/**
 * Create / reset responses surface the plaintext initial password exactly
 * once so the acting administrator can share it securely with the account
 * owner. The plaintext is never stored or logged.
 */
export interface AdminWithInitialPassword {
  admin: AdminWire;
  initial_password: string;
}

export interface AdminUpdateResponse {
  admin: AdminWire;
  /**
   * Present when an email change is staged. `token` is only returned when
   * SMTP email delivery is NOT operational (dev/offline fallback). When SMTP
   * is configured the confirmation link is emailed to the new address and
   * the token is withheld from the API response.
   */
  email_confirmation?: {
    token?: string;
    expires_at: string;
  };
}