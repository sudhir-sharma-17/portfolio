import React, { useState } from 'react';
import { Lock, Mail, ArrowLeft, ShieldAlert, Sparkles } from 'lucide-react';
import { authService, isSupabaseConfigured } from '../services/supabase';

interface LoginProps {
  onSuccess: (user: any) => void;
  onBackToSite: () => void;
}

export const Login: React.FC<LoginProps> = ({ onSuccess, onBackToSite }) => {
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
        setErrorMsg(error.message || 'Authentication failed. Please check your credentials.');
      } else if (user) {
        onSuccess(user);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'An unexpected error occurred during login.');
    } finally {
      setLoading(false);
    }
  };

  const handleUseDemoCredentials = () => {
    setEmail('admin@sudhirsharma.dev');
    setPassword('admin123');
  };

  return (
    <div className="min-h-screen bg-background text-primary flex flex-col justify-center items-center px-4 py-12 selection:bg-accent/30 selection:text-white">
      {/* Background ambient lighting */}
      <div className="absolute inset-0 bg-grid-pattern opacity-40 pointer-events-none" />
      <div className="absolute w-96 h-96 bg-accent/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative w-full max-w-md">
        {/* Back Link */}
        <div className="mb-6">
          <button
            onClick={onBackToSite}
            className="inline-flex items-center gap-2 text-xs font-mono text-primary-muted hover:text-white tracking-wider uppercase transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-accent-light" />
            <span>RETURN TO PUBLIC PORTFOLIO</span>
          </button>
        </div>

        {/* Login Box */}
        <div className="bg-surface border border-border rounded-2xl p-6 sm:p-8 shadow-2xl backdrop-blur-md">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-12 h-12 rounded-xl bg-accent/15 border border-accent/30 flex items-center justify-center mx-auto mb-3 text-accent-light">
              <Lock className="w-5 h-5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight uppercase">
              CMS AUTHENTICATION
            </h1>
            <p className="text-xs text-primary-muted mt-1 font-mono">
              Restricted portal for portfolio content management
            </p>
          </div>

          {/* Database Setup Notice */}
          {!supabaseActive && (
            <div className="mb-6 p-4 rounded-xl bg-amber-950/30 border border-amber-800/40 text-xs">
              <div className="flex items-start gap-2.5">
                <ShieldAlert className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-semibold text-amber-300">Supabase Credentials Not Yet Configured</p>
                  <p className="text-amber-200/80 leading-relaxed">
                    You can test all CMS Admin features in demo mode right now.
                  </p>
                  <button
                    type="button"
                    onClick={handleUseDemoCredentials}
                    className="inline-flex items-center gap-1 font-mono text-accent-light hover:underline pt-1 font-medium"
                  >
                    <Sparkles className="w-3 h-3" /> Auto-fill demo credentials
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Error Message */}
          {errorMsg && (
            <div className="mb-6 p-3.5 rounded-lg bg-red-950/50 border border-red-800/50 text-xs text-red-200 leading-relaxed font-mono">
              {errorMsg}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-xs font-mono font-medium text-primary-muted mb-2 uppercase tracking-wider">
                Admin Email
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-primary-dim">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                  className="w-full pl-10 pr-3 py-2.5 rounded-lg bg-surface-elevated border border-border focus:border-accent text-white placeholder:text-primary-dim text-sm font-mono transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono font-medium text-primary-muted mb-2 uppercase tracking-wider">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-primary-dim">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-3 py-2.5 rounded-lg bg-surface-elevated border border-border focus:border-accent text-white placeholder:text-primary-dim text-sm font-mono transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-lg bg-accent hover:bg-accent-hover disabled:opacity-50 text-white font-semibold text-xs sm:text-sm tracking-wider uppercase transition-all shadow-lg shadow-accent/20 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  <span>AUTHENTICATING...</span>
                </>
              ) : (
                <span>ENTER ADMIN PANEL</span>
              )}
            </button>
          </form>

          {/* Security footnote */}
          <div className="mt-8 pt-4 border-t border-border text-center">
            <span className="text-[10px] font-mono text-primary-dim">
              Protected by Supabase Row Level Security (RLS)
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
