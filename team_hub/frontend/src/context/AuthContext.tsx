import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Session, LoginCredentials, LoginResult, MfaRequiredResponse } from '../types/auth';
import { authApi } from '../api/auth.api';
import { apiClient } from '../api/client';
import { env } from '../config/env';

interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  mfaRequired: boolean;
  login: (credentials: LoginCredentials) => Promise<User | null>;
  verifyMfa: (code: string) => Promise<User>;
  cancelMfa: () => void;
  logout: () => Promise<void>;
  changePassword: (input: ChangePasswordInput) => Promise<void>;
  logoutAllDevices: () => Promise<void>;
  updateUser: (user: User) => void;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const SESSION_STORAGE_KEY = 'bm_teamhub_auth_session';

const isMfaRequiredResponse = (result: LoginResult): result is MfaRequiredResponse =>
  'requiresMfa' in result && result.requiresMfa === true;

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [mfaToken, setMfaToken] = useState<string | null>(null);

  const establishSession = (authRes: { user: User; token: string; expiresAt?: string }) => {
    const newSession: Session = {
      token: authRes.token,
      user: authRes.user,
      expiresAt: authRes.expiresAt || new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    };
    setSession(newSession);
    setUser(newSession.user);
    apiClient.setToken(newSession.token);
    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(newSession));
    return newSession.user;
  };

  // Initialize session from storage or default admin session in development
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const stored = sessionStorage.getItem(SESSION_STORAGE_KEY);
        if (stored) {
          const parsedSession: Session = JSON.parse(stored);
          // Check if session has expired
          if (new Date(parsedSession.expiresAt).getTime() > Date.now()) {
            setSession(parsedSession);
            setUser(parsedSession.user);
            apiClient.setToken(parsedSession.token);
            setIsLoading(false);
            return;
          } else {
            sessionStorage.removeItem(SESSION_STORAGE_KEY);
          }
        }

        // Auto-seed session for development if mock API is active
        if (env.USE_MOCK_API) {
          const authRes = await authApi.login({ email: 'admin@birthdaymessaging.com', password: 'admin' });
          if (isMfaRequiredResponse(authRes)) {
            setIsLoading(false);
            return;
          }
          const mockSession: Session = {
            token: authRes.token,
            user: authRes.user,
            expiresAt: authRes.expiresAt || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          };
          setSession(mockSession);
          setUser(mockSession.user);
          apiClient.setToken(mockSession.token);
          sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(mockSession));
        }
      } catch (err) {
        console.error('Failed to restore auth session', err);
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const login = async (credentials: LoginCredentials) => {
    setIsLoading(true);
    setError(null);
    setMfaToken(null);
    try {
      const result = await authApi.login(credentials);
      if (isMfaRequiredResponse(result)) {
        setMfaToken(result.mfaToken);
        return null;
      }
      return establishSession(result);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Invalid credentials. Please retry.';
      setError(msg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const verifyMfa = async (code: string) => {
    setIsLoading(true);
    setError(null);
    try {
      if (!mfaToken) {
        throw new Error('Your second-factor session has expired. Please sign in again.');
      }
      const result = await authApi.verifyMfa(mfaToken, code);
      setMfaToken(null);
      return establishSession(result);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'The security code is invalid or has expired.';
      setError(msg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const cancelMfa = () => {
    setMfaToken(null);
    setError(null);
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      await authApi.logout();
    } finally {
      setUser(null);
      setSession(null);
      setMfaToken(null);
      apiClient.setToken(null);
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
      setIsLoading(false);
    }
  };

  const clearError = () => setError(null);

  /** Replaces the authenticated user (e.g. after an email change is confirmed). */
  const updateUser = (next: User) => {
    setUser(next);
    if (session) {
      const updatedSession = { ...session, user: next };
      setSession(updatedSession);
      sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(updatedSession));
    }
  };

  const changePassword = async (input: ChangePasswordInput) => {
    setError(null);
    try {
      const result = await authApi.changePassword(input);
      const nextUser = (current: User | null): User =>
        current ? { ...current, mustChangePassword: false } : current!;
      if (session && result.token) {
        // The backend bumped the token version: it reissued a fresh token for
        // this device so it stays signed in while all other sessions are
        // revoked. Store the new token so this session remains valid.
        const updatedSession: Session = {
          ...session,
          token: result.token,
          expiresAt: result.expiresAt || session.expiresAt,
          user: nextUser(session.user),
        };
        setSession(updatedSession);
        setUser(updatedSession.user);
        apiClient.setToken(updatedSession.token);
        sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(updatedSession));
        return;
      }
      setUser(nextUser);
      if (session) {
        const updatedSession = {
          ...session,
          user: session.user ? { ...session.user, mustChangePassword: false } : session.user,
        };
        setSession(updatedSession);
        sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(updatedSession));
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to change password.';
      setError(msg);
      throw err;
    }
  };

  /** Signs out every other device; this one stays signed in with a fresh token. */
  const logoutAllDevices = async () => {
    setError(null);
    try {
      const result = await authApi.logoutAllDevices();
      if (session && result.token) {
        const updatedSession: Session = {
          ...session,
          token: result.token,
          expiresAt: result.expiresAt || session.expiresAt,
        };
        setSession(updatedSession);
        apiClient.setToken(updatedSession.token);
        sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(updatedSession));
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to sign out other devices.';
      setError(msg);
      throw err;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        isAuthenticated: Boolean(user && session),
        isLoading,
        error,
        mfaRequired: Boolean(mfaToken),
        login,
        verifyMfa,
        cancelMfa,
        logout,
        changePassword,
        logoutAllDevices,
        updateUser,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
