import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { usePageTitle } from '../../hooks/usePageTitle';
import { Button } from '../../components/ui/Button';
import { Lock, Mail, AlertCircle, ArrowRight, Home, Eye, EyeOff, ShieldCheck } from 'lucide-react';

export const LoginPage: React.FC = () => {
  usePageTitle('Login');
  const navigate = useNavigate();
  const location = useLocation();
  const { login, verifyMfa, cancelMfa, mfaRequired, error, clearError, isAuthenticated } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [mfaCode, setMfaCode] = useState('');

  const fromState = (location.state as { from?: { pathname?: string; search?: string } })?.from;
  const from = `${fromState?.pathname ?? '/admin'}${fromState?.search ?? ''}`;

  // If already authenticated, redirect to destination
  React.useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  const redirectAfterAuth = (user: { mustChangePassword?: boolean } | null) => {
    if (user?.mustChangePassword) {
      navigate('/admin/change-password', { replace: true });
    } else {
      navigate(from, { replace: true });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setLocalError('Please enter your administrative email address.');
      return;
    }

    setLocalError(null);
    clearError();
    setIsSubmitting(true);

    try {
      const user = await login({ email, password });
      if (user === null) {
        setMfaCode('');
        return;
      }
      redirectAfterAuth(user);
    } catch {
      // Handled by AuthContext error
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleMfaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(mfaCode.trim())) {
      setLocalError('Enter the 6-digit code from your authenticator app.');
      return;
    }
    setLocalError(null);
    clearError();
    setIsSubmitting(true);
    try {
      const user = await verifyMfa(mfaCode.trim());
      redirectAfterAuth(user);
    } catch {
      // Handled by AuthContext error
    } finally {
      setIsSubmitting(false);
    }
  };

  const displayedError = localError || error;

  return (
    <div className="min-h-screen bg-[#0f172a] text-white flex flex-col justify-between py-12 px-4 sm:px-6 lg:px-8">
      {/* Top Header */}
      <div className="max-w-md mx-auto w-full flex items-center justify-between">
        <Link to="/" className="inline-flex items-center gap-2 text-xs text-slate-400 hover:text-white transition-colors">
          <Home className="w-4 h-4" />
          <span>Back To Home</span>
        </Link>
      </div>

      {/* Main Card */}
      <div className="max-w-md mx-auto w-full space-y-8 bg-slate-800/90 border border-slate-700 p-8 rounded-3xl shadow-2xl">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-orange-500/10 text-[#ea580c] flex items-center justify-center mx-auto border border-orange-500/20">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight text-white">
            Admin Authentication
          </h2>
          <p className="text-xs text-slate-400">
            Sign in with authorized administrator credentials to manage BM TeamHub.
          </p>
        </div>

        {displayedError && (
          <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{displayedError}</span>
          </div>
        )}

        {mfaRequired ? (
          <form onSubmit={handleMfaSubmit} className="space-y-4">
            <div className="p-3.5 rounded-xl bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>
                Two-factor authentication is enabled for this account. Enter the 6-digit code from your authenticator app.
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                Security Code
              </label>
              <div className="relative">
                <ShieldCheck className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  pattern="[0-9]{6}"
                  maxLength={6}
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="123456"
                  autoComplete="one-time-code"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[#ea580c] tracking-[0.5em] text-center"
                />
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={isSubmitting}
              className="w-full py-3 mt-2"
              icon={<ShieldCheck className="w-4 h-4" />}
            >
              {isSubmitting ? 'Verifying...' : 'Verify & Sign In'}
            </Button>

            <button
              type="button"
              onClick={() => {
                setMfaCode('');
                cancelMfa();
              }}
              className="w-full text-center text-xs text-slate-500 hover:text-slate-300 transition-colors"
            >
              Start over
            </button>
          </form>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full pl-10 pr-11 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="md"
            disabled={isSubmitting}
            className="w-full py-3 mt-2"
            icon={<ArrowRight className="w-4 h-4" />}
          >
            {isSubmitting ? 'Authenticating...' : 'Sign In to Admin Console'}
          </Button>

          <div className="flex items-center justify-center">
            <Link
              to="/admin/forgot-password"
              className="text-xs text-slate-500 hover:text-slate-300 transition-colors"
            >
              Forgot password?
            </Link>
          </div>
        </form>
        )}
      </div>

      <div className="text-center text-xs text-slate-600">
        &copy; {new Date().getFullYear()} BirthdayMessaging. Authorized internal access only.
      </div>
    </div>
  );
};
