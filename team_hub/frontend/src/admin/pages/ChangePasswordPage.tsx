import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import QRCode from 'react-qr-code';
import { useAuth } from '../../context/AuthContext';
import { usePageTitle } from '../../hooks/usePageTitle';
import { authApi } from '../../api/auth.api';
import { Button } from '../../components/ui/Button';
import { KeyRound, Lock, AlertCircle, CheckCircle2, Eye, EyeOff, ShieldAlert, ShieldCheck, Copy, LogOut } from 'lucide-react';

export const ChangePasswordPage: React.FC = () => {
  usePageTitle('Change Password');
  const navigate = useNavigate();
  const { user, changePassword, logoutAllDevices, error, clearError } = useAuth();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Two-factor state
  const [totpEnabled, setTotpEnabled] = useState(Boolean(user?.totpEnabled));
  const [mfaSetup, setMfaSetup] = useState<{ secret: string; otpauth_url: string } | null>(null);
  const [mfaCode, setMfaCode] = useState('');
  const [mfaDisablePassword, setMfaDisablePassword] = useState('');
  const [mfaDisableCode, setMfaDisableCode] = useState('');
  const [mfaBusy, setMfaBusy] = useState(false);
  const [mfaError, setMfaError] = useState<string | null>(null);
  const [mfaSuccess, setMfaSuccess] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // "Log out all devices" state
  const [sessionsBusy, setSessionsBusy] = useState(false);
  const [sessionsError, setSessionsError] = useState<string | null>(null);
  const [sessionsSuccess, setSessionsSuccess] = useState<string | null>(null);

  const runLogoutAllDevices = async () => {
    setSessionsError(null);
    setSessionsSuccess(null);
    setSessionsBusy(true);
    try {
      await logoutAllDevices();
      setSessionsSuccess(
        'Every other device has been signed out. This device stays signed in.',
      );
    } catch (err) {
      setSessionsError(
        err instanceof Error ? err.message : 'Failed to sign out other devices.',
      );
    } finally {
      setSessionsBusy(false);
    }
  };

  const runMfaSetup = async () => {
    setMfaError(null);
    setMfaSuccess(null);
    setMfaBusy(true);
    try {
      const setup = await authApi.mfaSetup();
      setMfaSetup(setup);
    } catch (err) {
      setMfaError(err instanceof Error ? err.message : 'Failed to start setup.');
    } finally {
      setMfaBusy(false);
    }
  };

  const runMfaEnable = async () => {
    if (!/^\d{6}$/.test(mfaCode.trim())) {
      setMfaError('Enter the 6-digit code from your authenticator app.');
      return;
    }
    setMfaError(null);
    setMfaSuccess(null);
    setMfaBusy(true);
    try {
      await authApi.mfaEnable(mfaCode.trim());
      setTotpEnabled(true);
      setMfaSetup(null);
      setMfaCode('');
      setMfaSuccess('Two-factor authentication is now enabled for your account.');
    } catch (err) {
      setMfaError(err instanceof Error ? err.message : 'Failed to enable two-factor authentication.');
    } finally {
      setMfaBusy(false);
    }
  };

  const runMfaDisable = async () => {
    if (!mfaDisablePassword) {
      setMfaError('Enter your current password.');
      return;
    }
    if (!/^\d{6}$/.test(mfaDisableCode.trim())) {
      setMfaError('Enter the 6-digit code from your authenticator app.');
      return;
    }
    setMfaError(null);
    setMfaSuccess(null);
    setMfaBusy(true);
    try {
      await authApi.mfaDisable(mfaDisablePassword, mfaDisableCode.trim());
      setTotpEnabled(false);
      setMfaDisablePassword('');
      setMfaDisableCode('');
      setMfaSuccess('Two-factor authentication has been disabled for your account.');
    } catch (err) {
      setMfaError(err instanceof Error ? err.message : 'Failed to disable two-factor authentication.');
    } finally {
      setMfaBusy(false);
    }
  };

  const copySecret = async () => {
    if (!mfaSetup) return;
    try {
      await navigator.clipboard.writeText(mfaSetup.secret);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard may be unavailable; the secret remains visible on screen.
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setSuccess(null);
    clearError();

    if (newPassword.length < 8) {
      setLocalError('The new password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setLocalError('The new password and confirmation do not match.');
      return;
    }
    if (newPassword === currentPassword) {
      setLocalError('The new password must be different from the current password.');
      return;
    }

    setIsSubmitting(true);
    try {
      await changePassword({ currentPassword, newPassword });
      setSuccess('Your password has been updated successfully.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => navigate('/admin', { replace: true }), 1200);
    } catch {
      // Handled by AuthContext error
    } finally {
      setIsSubmitting(false);
    }
  };

  const displayedError = localError || error;

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Change Password
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          {user?.mustChangePassword
            ? 'For security, you must choose a new password before continuing.'
            : 'Update the password used to sign in to the admin console.'}
        </p>
      </div>

      {user?.mustChangePassword && (
        <div className="p-3.5 text-xs rounded-xl flex items-center gap-2.5 bg-amber-500/10 border border-amber-500/30 text-amber-400">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>
            Your password is still the generated default. You will not be able to use the admin console until you change it.
          </span>
        </div>
      )}

      {displayedError && (
        <div className="p-3.5 text-xs rounded-xl flex items-center gap-2.5 bg-red-500/10 border border-red-500/30 text-red-400">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{displayedError}</span>
        </div>
      )}

      {success && (
        <div className="p-3.5 text-xs rounded-xl flex items-center gap-2.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
              Current Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showCurrent ? 'text' : 'password'}
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Current password"
                autoComplete="current-password"
                className="w-full pl-10 pr-11 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
              />
              <button
                type="button"
                onClick={() => setShowCurrent((prev) => !prev)}
                aria-label={showCurrent ? 'Hide current password' : 'Show current password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
              >
                {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
              New Password
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showNew ? 'text' : 'password'}
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 8 characters"
                autoComplete="new-password"
                className="w-full pl-10 pr-11 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
              />
              <button
                type="button"
                onClick={() => setShowNew((prev) => !prev)}
                aria-label={showNew ? 'Hide new password' : 'Show new password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
              >
                {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
              Confirm New Password
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showConfirm ? 'text' : 'password'}
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                autoComplete="new-password"
                className="w-full pl-10 pr-11 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
              />
              <button
                type="button"
                onClick={() => setShowConfirm((prev) => !prev)}
                aria-label={showConfirm ? 'Hide confirmation' : 'Show confirmation'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
              >
                {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="md"
            disabled={isSubmitting}
            className="w-full py-3"
            icon={<KeyRound className="w-4 h-4" />}
          >
            {isSubmitting ? 'Updating Password...' : 'Update Password'}
          </Button>
        </form>
      </div>

      {/* Two-Factor Authentication */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Two-Factor Authentication</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Add an extra layer of security using a TOTP authenticator app such as Google Authenticator.
            </p>
          </div>
        </div>

        {mfaError && (
          <div className="p-3.5 text-xs rounded-xl flex items-center gap-2.5 bg-red-500/10 border border-red-500/30 text-red-400">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{mfaError}</span>
          </div>
        )}

        {mfaSuccess && (
          <div className="p-3.5 text-xs rounded-xl flex items-center gap-2.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{mfaSuccess}</span>
          </div>
        )}

        {totpEnabled ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runMfaDisable();
            }}
            className="space-y-4"
          >
            <p className="text-xs flex items-center gap-2 text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 rounded-xl px-3.5 py-2.5">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              Two-factor authentication is enabled. Every login now requires a security code.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                  Current Password
                </label>
                <input
                  type="password"
                  required
                  value={mfaDisablePassword}
                  onChange={(e) => setMfaDisablePassword(e.target.value)}
                  placeholder="Current password"
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                  Security Code
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  maxLength={6}
                  value={mfaDisableCode}
                  onChange={(e) => setMfaDisableCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="123456"
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
                />
              </div>
            </div>
            <Button
              type="submit"
              variant="danger"
              size="md"
              disabled={mfaBusy}
              icon={<ShieldAlert className="w-4 h-4" />}
            >
              {mfaBusy ? 'Disabling...' : 'Disable Two-Factor Authentication'}
            </Button>
          </form>
        ) : mfaSetup ? (
          <div className="space-y-4">
            <p className="text-xs text-slate-600 leading-relaxed">
              Scan the QR code below with your authenticator app, or enter the setup key manually. Then enter the 6-digit code it generates to finish enabling 2FA.
            </p>
            <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-3">
              <div className="flex justify-center">
                <div className="p-3 bg-white rounded-xl">
                  <QRCode value={mfaSetup.otpauth_url} size={180} aria-label="TOTP setup QR code" />
                </div>
              </div>
              <p className="text-xs text-slate-500 text-center">
                {user?.email}
              </p>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5 text-center">
                  Manual setup key
                </p>
                <p className="text-xs break-all font-mono text-slate-900 bg-white border border-slate-200 rounded-lg px-3 py-2.5 text-center">
                  {mfaSetup.secret}
                </p>
              </div>
              <p className="text-[11px] break-all text-slate-500">
                {mfaSetup.otpauth_url}
              </p>
              <div className="flex justify-center">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={copySecret}
                  icon={<Copy className="w-3.5 h-3.5" />}
                >
                  {copied ? 'Copied' : 'Copy Secret'}
                </Button>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Security Code
              </label>
              <input
                type="text"
                inputMode="numeric"
                required
                maxLength={6}
                value={mfaCode}
                onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, ''))}
                placeholder="123456"
                className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
              />
            </div>
            <div className="flex items-center justify-between gap-2">
              <Button
                type="button"
                variant="ghost"
                size="md"
                onClick={() => setMfaSetup(null)}
                disabled={mfaBusy}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="primary"
                size="md"
                onClick={runMfaEnable}
                disabled={mfaBusy}
                icon={<ShieldCheck className="w-4 h-4" />}
              >
                {mfaBusy ? 'Enabling...' : 'Enable Two-Factor Authentication'}
              </Button>
            </div>
          </div>
        ) : (
          <Button
            type="button"
            variant="primary"
            size="lg"
            className="w-full"
            onClick={runMfaSetup}
            disabled={mfaBusy}
            icon={<ShieldCheck className="w-4 h-4" />}
          >
            {mfaBusy ? 'Preparing Setup...' : 'Set Up Two-Factor Authentication'}
          </Button>
        )}
      </div>

      {/* Active Sessions */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-500/10 text-red-400 flex items-center justify-center shrink-0">
            <LogOut className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Active Sessions</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Sign out of every other device. You will stay signed in on this one.
            </p>
          </div>
        </div>

        {sessionsError && (
          <div className="p-3.5 text-xs rounded-xl flex items-center gap-2.5 bg-red-500/10 border border-red-500/30 text-red-400">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{sessionsError}</span>
          </div>
        )}

        {sessionsSuccess && (
          <div className="p-3.5 text-xs rounded-xl flex items-center gap-2.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{sessionsSuccess}</span>
          </div>
        )}

        <Button
          type="button"
          variant="danger"
          size="md"
          onClick={runLogoutAllDevices}
          disabled={sessionsBusy}
          icon={<LogOut className="w-4 h-4" />}
        >
          {sessionsBusy ? 'Signing Out Other Devices...' : 'Log Out All Other Devices'}
        </Button>
      </div>
    </div>
  );
};
