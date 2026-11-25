export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'editor' | 'viewer';
  avatarUrl?: string;
  mustChangePassword?: boolean;
  totpEnabled?: boolean;
}

export interface Session {
  token: string;
  refreshToken?: string;
  expiresAt: string;
  user: User;
}

export interface LoginCredentials {
  email: string;
  password?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  expiresAt?: string;
}

export interface MfaRequiredResponse {
  requiresMfa: true;
  mfaToken: string;
  expiresAt: string;
}

export type LoginResult = AuthResponse | MfaRequiredResponse;
