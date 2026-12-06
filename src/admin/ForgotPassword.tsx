import React, { useState } from 'react';
import { Mail, ArrowLeft, ShieldAlert, KeyRound, CheckCircle2, RefreshCw } from 'lucide-react';
import { authService, isSupabaseConfigured } from '../services/supabase';

interface ForgotPasswordProps {
  onBackToLogin: () => void;
  onBackToSite: () => void;
}

export const ForgotPassword: React.FC<ForgotPasswordProps> = ({
  onBackToLogin,
  onBackToSite,
}) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  const supabaseActive = isSupabaseConfigured();

  const handleResetRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || loading || cooldown > 0) return;

    setErrorMsg(null);
    setLoading(true);

    try {
      const { error } = await authService.resetPasswordForEmail(email.trim());

      if (error) {
        // Handle Supabase Auth rate limit errors or invalid configuration
        if (error.message.toLowerCase().includes('rate limit')) {
          setErrorMsg('Too many recovery attempts. Please wait a few minutes before trying again.');
        } else {
          setErrorMsg(error.message || 'Unable to send recovery email. Please verify your settings.');
        }
      } else {
        setSubmitted(true);
        // Set a 60-second cooldown before allowing a resend
        setCooldown(60);
        const timer = setInterval(() => {
          setCooldown((prev) => {
            if (prev <= 1) {
              clearInterval(timer);
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-primary flex flex-col justify-center items-center px-4 py-12 selection:bg-accent/30 selection:text-white relative">
      {/* Background ambient lighting */}
      <div className="absolute inset-0 bg-grid-pattern opacity-40 pointer-events-none" />
      <div className="absolute w-96 h-96 bg-accent/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative w-full max-w-md">
        {/* Navigation / Back link */}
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
              PASSWORD RECOVERY
            </h1>
            <p className="text-xs text-primary-muted mt-1 font-mono">
              Request a secure password reset link for your admin account
            </p>
          </div>

          {/* Supabase connection warning */}
          {!supabaseActive && (
            <div className="mb-6 p-4 rounded-xl bg-amber-950/50 border border-amber-800/50 text-xs">
              <div className="flex items-start gap-2.5">
                <ShieldAlert className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-semibold text-amber-300">Supabase Not Connected</p>
                  <p className="text-amber-300/80 leading-relaxed font-mono text-[11px]">
                    Missing Supabase configuration in `.env`. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Error message */}
          {errorMsg && (
            <div
              role="alert"
              className="mb-6 p-3.5 rounded-lg bg-red-950/50 border border-red-800/50 text-xs text-red-200 leading-relaxed font-mono flex items-start gap-2.5"
            >
              <ShieldAlert className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Success state */}
          {submitted ? (
            <div className="space-y-6">
              <div className="p-4 rounded-xl bg-emerald-950/50 border border-emerald-800/50 text-xs text-emerald-300 space-y-2">
                <div className="flex items-center gap-2 font-semibold text-emerald-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>Recovery Instructions Dispatched</span>
                </div>
                <p className="leading-relaxed text-emerald-300/90 font-mono text-[11px]">
                  If an account is associated with <span className="text-primary font-semibold">{email}</span>, a secure password reset link has been sent. Please check your inbox and spam folder.
                </p>
              </div>

              <div className="space-y-3">
                <button
                  type="button"
                  onClick={onBackToLogin}
                  className="w-full py-3 rounded-lg bg-accent hover:bg-accent-hover text-white font-semibold text-xs sm:text-sm tracking-wider uppercase transition-all shadow-lg shadow-accent/20 flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-background cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>RETURN TO LOGIN</span>
                </button>

                <button
                  type="button"
                  disabled={cooldown > 0 || loading}
                  onClick={handleResetRequest}
                  className="w-full py-2.5 rounded-lg bg-surface-elevated hover:bg-border text-primary-muted hover:text-primary font-mono text-xs tracking-wider uppercase transition-colors border border-border flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                  <span>
                    {cooldown > 0 ? `RESEND AVAILABLE IN ${cooldown}s` : 'RESEND RESET LINK'}
                  </span>
                </button>
              </div>
            </div>
          ) : (
            /* Request Form */
            <form onSubmit={handleResetRequest} className="space-y-5">
              <div>
                <label
                  htmlFor="recovery-email"
                  className="block text-xs font-mono font-medium text-primary-muted mb-2 uppercase tracking-wider"
                >
                  Admin Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-primary-dim">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    id="recovery-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@example.com"
                    className="w-full pl-10 pr-3 py-2.5 rounded-lg bg-surface-elevated border border-border focus:border-accent focus:ring-2 focus:ring-accent/30 text-primary placeholder:text-primary-dim text-sm font-mono transition-colors outline-none"
                  />
                </div>
                <p className="mt-2 text-[11px] text-primary-dim font-mono">
                  We'll send a one-time reset link directly to your registered address.
                </p>
              </div>

              <button
                type="submit"
                disabled={loading || !supabaseActive || !email.trim()}
                className="w-full py-3 rounded-lg bg-accent hover:bg-accent-hover disabled:opacity-50 text-white font-semibold text-xs sm:text-sm tracking-wider uppercase transition-all shadow-lg shadow-accent/20 flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-background cursor-pointer disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                    <span>SENDING RECOVERY LINK...</span>
                  </>
                ) : (
                  <span>SEND RECOVERY LINK</span>
                )}
              </button>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={onBackToLogin}
                  className="text-xs font-mono text-primary-muted hover:text-primary transition-colors focus:outline-none focus:underline"
                >
                  Remember your password? Sign In
                </button>
              </div>
            </form>
          )}

          {/* Security Footnote */}
          <div className="mt-8 pt-4 border-t border-border text-center">
            <span className="text-[10px] font-mono text-primary-dim">
              Protected by Supabase Auth & Secure Link Tokens
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
