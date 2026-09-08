import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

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
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

/**
 * Authentication Helpers
 */
export const authService = {
  signIn: async (email: string, password: string) => {
    if (!supabase) {
      // Demo/Mock Admin Auth fallback when Supabase is not configured yet
      if (email === 'admin@sudhirsharma.dev' && password === 'admin123') {
        const mockUser = { id: 'mock-admin-id', email };
        localStorage.setItem('portfolio_mock_auth', JSON.stringify(mockUser));
        return { user: mockUser, error: null };
      }
      return {
        user: null,
        error: new Error('Supabase is not configured yet. You can test demo credentials: admin@sudhirsharma.dev / admin123'),
      };
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return { user: null, error };
    }

    return { user: data.user, error: null };
  },

  signOut: async () => {
    if (!supabase) {
      localStorage.removeItem('portfolio_mock_auth');
      return { error: null };
    }

    const { error } = await supabase.auth.signOut();
    return { error };
  },

  getCurrentUser: async () => {
    if (!supabase) {
      const mock = localStorage.getItem('portfolio_mock_auth');
      if (mock) {
        try {
          return JSON.parse(mock);
        } catch {
          return null;
        }
      }
      return null;
    }

    const { data } = await supabase.auth.getUser();
    return data?.user || null;
  },

  onAuthStateChange: (callback: (user: any) => void) => {
    if (!supabase) {
      const checkMock = () => {
        const mock = localStorage.getItem('portfolio_mock_auth');
        callback(mock ? JSON.parse(mock) : null);
      };
      window.addEventListener('storage', checkMock);
      return {
        unsubscribe: () => window.removeEventListener('storage', checkMock),
      };
    }

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        callback(session?.user || null);
      }
    );

    return {
      unsubscribe: () => {
        authListener.subscription.unsubscribe();
      },
    };
  },
};
