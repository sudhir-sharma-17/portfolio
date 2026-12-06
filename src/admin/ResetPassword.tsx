import React, { useState, useEffect } from 'react';
import {
  Lock,
  ArrowLeft,
  ShieldAlert,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  ArrowRight,
} from 'lucide-react';
import { authService, isSupabaseConfigured } from '../services/supabase';

interface ResetPasswordProps {
  onSuccess: () => void;
  onBackToLogin: () => void;
  onBackToSite: () => void;
  onRequestNewLink: () => void;
}

export const ResetPassword: React.FC<ResetPasswordProps> = ({
  onSuccess,
  onBackToLogin,
  onBackToSite,
  onRequestNewLink,
}) => {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [sessionValid, setSessionValid] = useState<boolean | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const supabaseActive = isSupabaseConfigured();

  // Validate session on mount
  useEffect(() => {
    let isMounted = true;
    let authListenerCleanup: (() => void) | null = null;

    const verifySession = async () => {
      // 1. Process URL tokens / PKCE code / recovery parameters
      const result = await authService.processRecoveryUrl();
      if (!isMounted) return;

      if (result.error) {
        setSessionValid(false);
        setErrorMsg(result.error.message);
        setCheckingSession(false);
        return;
      }

      if (result.session) {
        setSessionValid(true);
        setCheckingSession(false);
        return;
      }

      // 2. Listen to active auth state changes in case asynchronous Supabase token exchange is in flight
      const { unsubscribe } = authService.onAuthStateChange((user, event, session) => {
        if (!isMounted) return;
        if (
          session ||
          user ||
          event === 'PASSWORD_RECOVERY' ||
          event === 'SIGNED_IN' ||
          event === 'INITIAL_SESSION'
        ) {
          if (session || user) {
            setSessionValid(true);
            setCheckingSession(false);
          }
        }
      });
      authListenerCleanup = unsubscribe;

      // 3. Fallback timeout: check session again after brief network buffer
      setTimeout(async () => {
        if (!isMounted) return;
        const currentSession = await authService.getSession();
        if (currentSession) {
          setSessionValid(true);
        } else {
          setSessionValid(false);
          setErrorMsg(
            'No active password recovery session found. Your recovery link may have expired or already been used.'
          );
        }
        setCheckingSession(false);
      }, 1500);
    };

    verifySession();

    return () => {
      isMounted = false;
      if (authListenerCleanup) {
        authListenerCleanup();
      }
    };
  }, []);

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    // Client-side validations
    if (newPassword.length < 8) {
      setErrorMsg('Password must be at least 8 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMsg('Passwords do not match. Please re-enter.');
      return;
    }

    setLoading(true);

    try {
      const { error } = await authService.updatePassword(newPassword);

      if (error) {
        if (error.message.toLowerCase().includes('same_password')) {
          setErrorMsg('New password must be different from your previous password.');
        } else {
          setErrorMsg(error.message || 'Failed to update password. Please try again.');
        }
      } else {
        setSuccess(true);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'An unexpected error occurred while resetting password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-primary flex flex-col justify-center items-center px-4 py-12 selection:bg-accent/30 selection:text-white relative">
      {/* Ambient background lighting */}
      <div className="absolute inset-0 bg-grid-pattern opacity-40 pointer-events-none" />
      <div className="absolute w-96 h-96 bg-accent/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative w-full max-w-md">
        {/* Navigation Link */}
        <div className="mb-6 flex items-center justify-between">
          <button
            type="button"
            onClick={onBackToLogin}
            className="inline-flex items-center gap-2 text-xs font-mono text-primary-muted hover:text-primary tracking-wider uppercase transition-colors focus:outline-none focus:ring-2 focus:ring-accent rounded px-2 py-1"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-accent-light" />
            <span>BACK TO LOGIN</span>
          </button>

          <button
            type="button"
            onClick={onBackToSite}
            className="text-xs font-mono text-primary-dim hover:text-primary-muted transition-colors px-2 py-1"
          >
            PORTFOLIO
          </button>
        </div>

        {/* Card Box */}
        <div className="card-silver-beam bg-surface border border-border rounded-2xl p-6 sm:p-8 shadow-2xl backdrop-blur-md">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-12 h-12 rounded-xl bg-accent/15 border border-accent/30 flex items-center justify-center mx-auto mb-3 text-accent-light shadow-inner">
              <KeyRound className="w-5 h-5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-primary tracking-tight uppercase">
              SET NEW PASSWORD
            </h1>
            <p className="text-xs text-primary-muted mt-1 font-mono">
              Create a strong new password for your CMS account
            </p>
          </div>

          {/* Checking Session State */}
          {checkingSession && (
            <div className="py-8 text-center space-y-3">
              <div className="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-xs font-mono text-primary-muted">
                Verifying recovery security token...
              </p>
            </div>
          )}

          {/* Invalid or Expired Session State */}
          {!checkingSession && sessionValid === false && !success && (
            <div className="space-y-6">
              <div className="p-4 rounded-xl bg-red-950/50 border border-red-800/50 text-xs text-red-200 space-y-2">
                <div className="flex items-center gap-2 font-semibold text-red-300">
                  <ShieldAlert className="w-4 h-4 text-red-400 flex-shrink-0" />
                  <span>Invalid or Expired Link</span>
                </div>
                <p className="leading-relaxed font-mono text-[11px] text-red-200/90">
                  {errorMsg || 'This password reset link is invalid, expired, or has already been used. Please request a fresh reset link.'}
                </p>
              </div>

              <div className="space-y-3">
                <button
                  type="button"
                  onClick={onRequestNewLink}
                  className="w-full py-3 rounded-lg bg-accent hover:bg-accent-hover text-white font-semibold text-xs sm:text-sm tracking-wider uppercase transition-all shadow-lg shadow-accent/20 flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-background cursor-pointer"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>REQUEST NEW RECOVERY LINK</span>
                </button>

                <button
                  type="button"
                  onClick={onBackToLogin}
                  className="w-full py-2.5 rounded-lg bg-surface-elevated hover:bg-border text-primary-muted hover:text-primary font-mono text-xs tracking-wider uppercase transition-colors border border-border flex items-center justify-center gap-2"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>RETURN TO LOGIN</span>
                </button>
              </div>
            </div>
          )}

          {/* Success State */}
          {!checkingSession && success && (
            <div className="space-y-6">
              <div className="p-4 rounded-xl bg-emerald-950/50 border border-emerald-800/50 text-xs text-emerald-300 space-y-2">
                <div className="flex items-center gap-2 font-semibold text-emerald-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>Password Reset Complete</span>
                </div>
                <p className="leading-relaxed font-mono text-[11px] text-emerald-300/90">
                  Your new admin password has been set successfully. You can now access the CMS portal.
                </p>
              </div>

              <button
                type="button"
                onClick={onSuccess}
                className="w-full py-3 rounded-lg bg-accent hover:bg-accent-hover text-white font-semibold text-xs sm:text-sm tracking-wider uppercase transition-all shadow-lg shadow-accent/20 flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-background cursor-pointer"
              >
                <span>CONTINUE TO CMS DASHBOARD</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Password Reset Form */}
          {!checkingSession && sessionValid === true && !success && (
            <form onSubmit={handleResetPassword} className="space-y-5">
              {errorMsg && (
                <div
                  role="alert"
                  className="p-3.5 rounded-lg bg-red-950/50 border border-red-800/50 text-xs text-red-200 leading-relaxed font-mono flex items-start gap-2.5"
                >
                  <ShieldAlert className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* New Password */}
              <div>
                <label
                  htmlFor="new-password"
                  className="block text-xs font-mono font-medium text-primary-muted mb-2 uppercase tracking-wider"
                >
                  New Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-primary-dim">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    id="new-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 8 characters"
                    className="w-full pl-10 pr-10 py-2.5 rounded-lg bg-surface-elevated border border-border focus:border-accent focus:ring-2 focus:ring-accent/30 text-primary placeholder:text-primary-dim text-sm font-mono transition-colors outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-primary-dim hover:text-primary transition-colors focus:outline-none"
                    title={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div>
                <label
                  htmlFor="confirm-password"
                  className="block text-xs font-mono font-medium text-primary-muted mb-2 uppercase tracking-wider"
                >
                  Confirm New Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-primary-dim">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    id="confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your new password"
                    className="w-full pl-10 pr-3 py-2.5 rounded-lg bg-surface-elevated border border-border focus:border-accent focus:ring-2 focus:ring-accent/30 text-primary placeholder:text-primary-dim text-sm font-mono transition-colors outline-none"
                  />
                </div>
              </div>

              {/* Password Requirement Hint */}
              <div className="p-3 rounded-lg bg-surface-elevated/50 border border-border/60 text-[11px] font-mono text-primary-muted space-y-1">
                <p className="text-primary font-medium">Password Requirements:</p>
                <ul className="list-disc list-inside space-y-0.5 text-primary-dim">
                  <li className={newPassword.length >= 8 ? 'text-emerald-400' : ''}>
                    At least 8 characters in length
                  </li>
                  <li className={newPassword && newPassword === confirmPassword ? 'text-emerald-400' : ''}>
                    Passwords must match
                  </li>
                </ul>
              </div>

              <button
                type="submit"
                disabled={loading || !supabaseActive || !newPassword || !confirmPassword}
                className="w-full py-3 rounded-lg bg-accent hover:bg-accent-hover disabled:opacity-50 text-white font-semibold text-xs sm:text-sm tracking-wider uppercase transition-all shadow-lg shadow-accent/20 flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-background cursor-pointer disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                    <span>UPDATING PASSWORD...</span>
                  </>
                ) : (
                  <span>UPDATE &amp; SAVE PASSWORD</span>
                )}
              </button>
            </form>
          )}

          {/* Security Footnote */}
          <div className="mt-8 pt-4 border-t border-border text-center">
            <span className="text-[10px] font-mono text-primary-dim">
              Protected by Supabase Auth & Row Level Security (RLS)
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
