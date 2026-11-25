import { apiClient } from './client';
import { env } from '../config/env';
import { mockApiAdapter } from './mock/mockAdapter';
import { LoginResult, User } from '../types/auth';

export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
}

export interface MfaSetupResult {
  secret: string;
  otpauth_url: string;
}

export interface EmailConfirmResult {
  user: User;
}

/** Password change / logout-all reissue a session token with a new version. */
export interface ReissuedSessionResult {
  changed?: boolean;
  loggedOutAllDevices?: boolean;
  token: string;
  expiresAt?: string;
}

export const authApi = {
  login: async (credentials: { email: string; password?: string }): Promise<LoginResult> => {
    if (env.USE_MOCK_API) {
      return mockApiAdapter.login(credentials);
    }
    return apiClient.post<LoginResult>('/auth/login', credentials);
  },

  verifyMfa: async (mfaToken: string, code: string): Promise<{ user: User; token: string; expiresAt?: string }> => {
    if (env.USE_MOCK_API) {
      return mockApiAdapter.verifyMfa(mfaToken, code);
    }
    return apiClient.post<{ user: User; token: string; expiresAt?: string }>('/auth/mfa', { mfaToken, code });
  },

  mfaSetup: async (): Promise<MfaSetupResult> => {
    if (env.USE_MOCK_API) {
      return mockApiAdapter.mfaSetup();
    }
    return apiClient.post<MfaSetupResult>('/auth/mfa/setup');
  },

  mfaEnable: async (code: string): Promise<{ enabled: boolean }> => {
    if (env.USE_MOCK_API) {
      return mockApiAdapter.mfaEnable(code);
    }
    return apiClient.post<{ enabled: boolean }>('/auth/mfa/enable', { code });
  },

  mfaDisable: async (currentPassword: string, code: string): Promise<{ disabled: boolean }> => {
    if (env.USE_MOCK_API) {
      return mockApiAdapter.mfaDisable(currentPassword, code);
    }
    return apiClient.post<{ disabled: boolean }>('/auth/mfa/disable', { currentPassword, code });
  },

  emailConfirm: async (token: string): Promise<EmailConfirmResult> => {
    if (env.USE_MOCK_API) {
      return mockApiAdapter.emailConfirm(token);
    }
    return apiClient.post<EmailConfirmResult>('/auth/email/confirm', { token });
  },

  logout: async (): Promise<void> => {
    if (env.USE_MOCK_API) {
      return;
    }
    try {
      await apiClient.post('/auth/logout');
    } catch {
      // Ignore logout network errors
    }
  },

  getCurrentUser: async (): Promise<User | null> => {
    if (env.USE_MOCK_API) {
      return null;
    }
    try {
      const response = await apiClient.get<{ user: User }>('/auth/me');
      return response?.user ?? null;
    } catch {
      return null;
    }
  },

  changePassword: async (input: ChangePasswordInput): Promise<ReissuedSessionResult> => {
    if (env.USE_MOCK_API) {
      return mockApiAdapter.changePassword(input);
    }
    return apiClient.post<ReissuedSessionResult>('/auth/change-password', input);
  },

  logoutAllDevices: async (): Promise<ReissuedSessionResult> => {
    if (env.USE_MOCK_API) {
      return mockApiAdapter.logoutAllDevices();
    }
    return apiClient.post<ReissuedSessionResult>('/auth/logout-all');
  },

  forgotPassword: async (email: string): Promise<{ requested: true }> => {
    if (env.USE_MOCK_API) {
      return mockApiAdapter.forgotPassword(email);
    }
    return apiClient.post<{ requested: true }>('/auth/forgot-password', { email });
  },

  resetPassword: async (token: string, newPassword: string): Promise<{ reset: true }> => {
    if (env.USE_MOCK_API) {
      return mockApiAdapter.resetPassword(token, newPassword);
    }
    return apiClient.post<{ reset: true }>('/auth/reset-password', { token, newPassword });
  },
};