import { z } from 'zod';
import type { AdminRole } from '../../shared/constants/auth.js';

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const mfaLoginSchema = z.object({
  mfaToken: z.string().min(1),
  code: z.string().min(6).max(6),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8).max(128),
});

export const mfaEnableSchema = z.object({
  code: z.string().min(6).max(6),
});

export const mfaDisableSchema = z.object({
  currentPassword: z.string().min(1),
  code: z.string().min(6).max(6),
});

export const emailConfirmSchema = z.object({
  token: z.string().min(1),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1),
  newPassword: z.string().min(8).max(128),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type MfaLoginInput = z.infer<typeof mfaLoginSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type MfaEnableInput = z.infer<typeof mfaEnableSchema>;
export type MfaDisableInput = z.infer<typeof mfaDisableSchema>;
export type EmailConfirmInput = z.infer<typeof emailConfirmSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  mustChangePassword: boolean;
  totpEnabled: boolean;
}

export interface AuthResponse {
  user: AuthUser;
  token: string;
  expiresAt: string;
}

export interface MfaRequiredResponse {
  requiresMfa: true;
  mfaToken: string;
  expiresAt: string;
}