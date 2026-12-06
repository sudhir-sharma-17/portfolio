import React, { useState } from 'react';
import { Lock, Mail, ArrowLeft, ShieldAlert } from 'lucide-react';
import { authService, isSupabaseConfigured } from '../services/supabase';

interface LoginProps {
  onSuccess: (user: any) => void;
  onBackToSite: () => void;
  onForgotPassword?: () => void;
}

export const Login: React.FC<LoginProps> = ({ onSuccess, onBackToSite, onForgotPassword }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const supabaseActive = isSupabaseConfigured();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    try {
      const { user, error } = await authService.signIn(email, password);
      if (error) {
        // Map common Supabase Auth errors to clear messages
        if (error.message.toLowerCase().includes('invalid login credentials')) {
          setErrorMsg('Invalid email or password. Please check your credentials and try again.');
        } else if (error.message.toLowerCase().includes('email not confirmed')) {
          setErrorMsg('Email address not confirmed. Please check your inbox or confirm in Supabase Dashboard.');
        } else {
          setErrorMsg(error.message || 'Authentication failed. Please check your credentials.');
        }
      } else if (user) {
        onSuccess(user);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'An unexpected error occurred during login.');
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
        {/* Back Link */}
        <div className="mb-6">
          <button
            type="button"
            onClick={onBackToSite}
            className="inline-flex items-center gap-2 text-xs font-mono text-primary-muted hover:text-primary tracking-wider uppercase transition-colors focus:outline-none focus:ring-2 focus:ring-accent rounded px-2 py-1"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-accent-light" />
            <span>RETURN TO PUBLIC PORTFOLIO</span>
          </button>
        </div>

        {/* Login Box */}
        <div className="card-silver-beam bg-surface border border-border rounded-2xl p-6 sm:p-8 shadow-2xl backdrop-blur-md">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-12 h-12 rounded-xl bg-accent/15 border border-accent/30 flex items-center justify-center mx-auto mb-3 text-accent-light shadow-inner">
              <Lock className="w-5 h-5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-primary tracking-tight uppercase">
              CMS ADMIN LOGIN
            </h1>
            <p className="text-xs text-primary-muted mt-1 font-mono">
              Restricted portal for portfolio content management
            </p>
          </div>

          {/* Supabase connection warning if not configured */}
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

          {/* Error Message */}
          {errorMsg && (
            <div
              role="alert"
              className="mb-6 p-3.5 rounded-lg bg-red-950/50 border border-red-800/50 text-xs text-red-200 leading-relaxed font-mono flex items-start gap-2.5"
            >
              <ShieldAlert className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-5" noValidate={false}>
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-mono font-medium text-primary-muted mb-2 uppercase tracking-wider"
              >
                Admin Email
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-primary-dim">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                  className="w-full pl-10 pr-3 py-2.5 rounded-lg bg-surface-elevated border border-border focus:border-accent focus:ring-2 focus:ring-accent/30 text-primary placeholder:text-primary-dim text-sm font-mono transition-colors outline-none"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-mono font-medium text-primary-muted uppercase tracking-wider"
                >
                  Password
                </label>
                {onForgotPassword && (
                  <button
                    type="button"
                    onClick={onForgotPassword}
                    className="text-xs font-mono text-accent-light hover:text-primary transition-colors focus:outline-none focus:ring-1 focus:ring-accent rounded px-1"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-primary-dim">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="admin-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-3 py-2.5 rounded-lg bg-surface-elevated border border-border focus:border-accent focus:ring-2 focus:ring-accent/30 text-primary placeholder:text-primary-dim text-sm font-mono transition-colors outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !supabaseActive}
              className="w-full py-3 rounded-lg bg-accent hover:bg-accent-hover disabled:opacity-50 text-white font-semibold text-xs sm:text-sm tracking-wider uppercase transition-all shadow-lg shadow-accent/20 flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-background cursor-pointer disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  <span>AUTHENTICATING...</span>
                </>
              ) : (
                <span>SIGN IN TO CMS</span>
              )}
            </button>
          </form>

          {/* Security footnote */}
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
