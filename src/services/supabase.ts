import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  '';

export const isSupabaseConfigured = (): boolean => {
  return (
    typeof supabaseUrl === 'string' &&
    supabaseUrl.trim() !== '' &&
    !supabaseUrl.includes('your-project-id') &&
    typeof supabaseAnonKey === 'string' &&
    supabaseAnonKey.trim() !== '' &&
    !supabaseAnonKey.includes('your-anon-key')
  );
};

// Singleton Supabase Client (safe fallback if credentials missing)
export const supabase: SupabaseClient | null = isSupabaseConfigured()
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        storage: typeof window !== 'undefined' ? window.sessionStorage : undefined,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

/**
 * Resolves the absolute URL for the admin password reset destination
 */
export const getPasswordRecoveryRedirectUrl = (): string => {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return `${window.location.origin}/#/admin/reset-password`;
  }
  return 'http://localhost:5173/#/admin/reset-password';
};

/**
 * Authentication Service Layer
 * Interacts directly with Supabase Auth for session handling and credential verification.
 */
export const authService = {
  signIn: async (email: string, password: string) => {
    if (!supabase) {
      return {
        user: null,
        error: new Error('Supabase client is not configured. Please verify your environment variables.'),
      };
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      return { user: null, session: null, error };
    }

    return { user: data.user, session: data.session, error: null };
  },

  signOut: async () => {
    if (!supabase) {
      return { error: null };
    }

    const { error } = await supabase.auth.signOut();
    return { error };
  },

  getSession: async () => {
    if (!supabase) return null;
    const { data, error } = await supabase.auth.getSession();
    if (error) return null;
    return data?.session || null;
  },

  getCurrentUser: async () => {
    if (!supabase) return null;

    try {
      const { data, error } = await supabase.auth.getUser();
      if (error) return null;
      return data?.user || null;
    } catch {
      return null;
    }
  },

  resetPasswordForEmail: async (email: string, redirectTo?: string) => {
    if (!supabase) {
      return {
        data: null,
        error: new Error('Supabase client is not configured. Please verify your environment variables.'),
      };
    }

    const defaultRedirectTo = getPasswordRecoveryRedirectUrl();

    const { data, error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: redirectTo || defaultRedirectTo,
    });

    return { data, error };
  },

  processRecoveryUrl: async () => {
    if (!supabase) {
      return { session: null, isRecovery: false, error: new Error('Supabase not configured') };
    }

    const hash = window.location.hash;
    const search = window.location.search;
    const fullUrl = window.location.href;

    // Check for error parameters in URL (e.g. otp_expired, access_denied)
    const errorMatch = fullUrl.match(/[?#&]error=([^&]+)/);
    const errorCodeMatch = fullUrl.match(/[?#&]error_code=([^&]+)/);
    const errorDescMatch = fullUrl.match(/[?#&]error_description=([^&]+)/);

    if (errorMatch || errorCodeMatch) {
      const errorCode = errorCodeMatch ? decodeURIComponent(errorCodeMatch[1]) : '';
      const errorDesc = errorDescMatch
        ? decodeURIComponent(errorDescMatch[1].replace(/\+/g, ' '))
        : 'Recovery token is invalid or expired.';
      return {
        session: null,
        isRecovery: true,
        error: new Error(
          errorCode === 'otp_expired'
            ? 'This password recovery link has expired. Please request a new one.'
            : errorDesc
        ),
      };
    }

    // 1. Process PKCE Code (in window.location.search or inside hash string)
    const codeMatch = search.match(/[?&]code=([^&]+)/) || hash.match(/[?&#]code=([^&]+)/);
    if (codeMatch && codeMatch[1]) {
      const code = decodeURIComponent(codeMatch[1]);
      try {
        const { data, error } = await supabase.auth.exchangeCodeForSession(code);
        if (data?.session) {
          return { session: data.session, isRecovery: true, error: null };
        }
        if (error) {
          return { session: null, isRecovery: true, error };
        }
      } catch (err: any) {
        console.warn('exchangeCodeForSession note:', err);
      }
    }

    // 2. Process Implicit Tokens (access_token & refresh_token in hash)
    const accessTokenMatch = hash.match(/[#&]access_token=([^&]+)/);
    const refreshTokenMatch = hash.match(/[#&]refresh_token=([^&]+)/);
    const typeMatch = hash.match(/[#&]type=([^&]+)/) || search.match(/[?&]type=([^&]+)/);
    const isRecoveryType = typeMatch && decodeURIComponent(typeMatch[1]) === 'recovery';

    if (accessTokenMatch && refreshTokenMatch) {
      const access_token = decodeURIComponent(accessTokenMatch[1]);
      const refresh_token = decodeURIComponent(refreshTokenMatch[1]);
      try {
        const { data, error } = await supabase.auth.setSession({
          access_token,
          refresh_token,
        });
        if (data?.session) {
          return { session: data.session, isRecovery: true, error: null };
        }
        if (error) {
          return { session: null, isRecovery: Boolean(isRecoveryType), error };
        }
      } catch (err: any) {
        console.warn('setSession note:', err);
      }
    }

    // 3. Check existing active session
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      if (sessionData?.session) {
        return { session: sessionData.session, isRecovery: Boolean(isRecoveryType), error: null };
      }
    } catch {}

    return { session: null, isRecovery: Boolean(isRecoveryType), error: null };
  },

  updatePassword: async (newPassword: string) => {
    if (!supabase) {
      return {
        data: null,
        error: new Error('Supabase client is not configured. Please verify your environment variables.'),
      };
    }

    const { data, error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    return { data, error };
  },

  onAuthStateChange: (
    callback: (user: any, event?: string, session?: any) => void
  ) => {
    if (!supabase) {
      return {
        unsubscribe: () => {},
      };
    }

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        callback(session?.user || null, event, session || null);
      }
    );

    return {
      unsubscribe: () => {
        authListener.subscription.unsubscribe();
      },
    };
  },
};
