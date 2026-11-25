import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { usePageTitle } from '../../hooks/usePageTitle';
import { authApi } from '../../api/auth.api';
import { Button } from '../../components/ui/Button';
import { CheckCircle2, AlertCircle, Home, ShieldCheck } from 'lucide-react';

export const ConfirmEmailPage: React.FC = () => {
  usePageTitle('Confirm Email');
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') ?? '';
  const { isAuthenticated, isLoading, updateUser } = useAuth();

  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [error, setError] = useState<string | null>(null);
  const ran = useRef(false);

  const returnTo = `/admin/confirm-email?${searchParams.toString()}`;

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated) {
      // Confirmation requires a live session for the account owner.
      navigate('/admin/login', { state: { from: { pathname: '/admin/confirm-email', search: searchParams.toString() } } });
      return;
    }
    if (!token) {
      setStatus('error');
      setError('This confirmation link is missing its token and cannot be used.');
      return;
    }
    if (ran.current) return;
    ran.current = true;

    const run = async () => {
      setStatus('loading');
      try {
        const result = await authApi.emailConfirm(token);
        updateUser(result.user);
        setStatus('success');
      } catch (err) {
        setStatus('error');
        setError(err instanceof Error ? err.message : 'This confirmation link is invalid or has expired.');
      }
    };
    run();
  }, [isAuthenticated, isLoading, token, navigate, updateUser, searchParams]);

  return (
    <div className="min-h-screen bg-[#0f172a] text-white flex flex-col justify-between py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md mx-auto w-full flex items-center justify-between">
        <Link to="/" className="inline-flex items-center gap-2 text-xs text-slate-400 hover:text-white transition-colors">
          <Home className="w-4 h-4" />
          <span>Back To Home</span>
        </Link>
      </div>

      <div className="max-w-md mx-auto w-full space-y-8 bg-slate-800/90 border border-slate-700 p-8 rounded-3xl shadow-2xl text-center">
        <div className="w-12 h-12 rounded-2xl bg-orange-500/10 text-[#ea580c] flex items-center justify-center mx-auto border border-orange-500/20">
          <ShieldCheck className="w-6 h-6" />
        </div>

        {status === 'loading' && (
          <div className="space-y-2">
            <h2 className="text-xl font-extrabold tracking-tight text-white">Confirming Email Change</h2>
            <p className="text-xs text-slate-400">Verifying the confirmation link...</p>
          </div>
        )}

        {status === 'success' && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-start gap-2.5 text-left">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                Your email address has been confirmed and updated. Future sign-ins use the new address.
              </span>
            </div>
            <Button type="button" variant="primary" size="md" className="w-full" onClick={() => navigate('/admin', { replace: true })}>
              Continue to Admin Console
            </Button>
          </div>
        )}

        {status === 'error' && (
          <div className="space-y-4">
            <h2 className="text-xl font-extrabold tracking-tight text-white">Unable to Confirm Email</h2>
            <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-start gap-2.5 text-left">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
            <Button
              type="button"
              variant="outline"
              size="md"
              className="w-full"
              onClick={() => navigate(returnTo, { replace: true })}
            >
              Try Again
            </Button>
          </div>
        )}
      </div>

      <div className="text-center text-xs text-slate-600">
        &copy; {new Date().getFullYear()} BirthdayMessaging. Authorized internal access only.
      </div>
    </div>
  );
};