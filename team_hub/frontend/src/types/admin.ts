export type AdminRole = 'admin' | 'editor' | 'viewer';

export interface AdminAccount {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  pending_email: string | null;
  role: AdminRole;
  is_active: boolean;
  must_change_password: boolean;
  totp_enabled: boolean;
  last_login_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateAdminInput {
  first_name: string;
  last_name: string;
  email: string;
  role?: AdminRole;
}

export interface UpdateAdminInput {
  first_name?: string;
  last_name?: string;
  email?: string;
  role?: AdminRole;
  is_active?: boolean;
}

export interface AdminWithInitialPassword {
  admin: AdminAccount;
  initial_password: string;
}

export interface AdminUpdateResult {
  admin: AdminAccount;
  /**
   * Present when an email change is staged. `token` is only returned when
   * SMTP email delivery is not operational (dev/offline fallback); with SMTP
   * configured the confirmation link is emailed instead.
   */
  email_confirmation?: {
    token?: string;
    expires_at: string;
  };
}

export const ADMIN_ROLE_LABELS: Record<AdminRole, string> = {
  admin: 'Administrator',
  editor: 'Editor',
  viewer: 'Viewer',
};

export interface AuditLogEntry {
  id: number;
  actor_id: string | null;
  action: string;
  entity_type: string | null;
  entity_id: string | null;
  success: boolean | null;
  ip: string | null;
  user_agent: string | null;
  metadata: unknown;
  created_at: string;
}