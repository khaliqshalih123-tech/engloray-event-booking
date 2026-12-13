import { supabase, isSupabaseConfigured } from './supabaseClient';

const BLOCKED_REDIRECT_PATHS = ['/login', '/register'];

export function getSafeRedirectPath(path, fallback = '/my-bookings') {
  if (typeof path !== 'string') return fallback;
  const trimmed = path.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.startsWith('/\\')) {
    return fallback;
  }
  const basePath = trimmed.split('?')[0].split('#')[0];
  if (BLOCKED_REDIRECT_PATHS.includes(basePath)) {
    return fallback;
  }
  return trimmed;
}

export const authService = {
  async signUp({ fullName, email, phone, password }) {
    if (!isSupabaseConfigured) {
      throw new Error('Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to client/.env.');
    }
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/login`,
        data: { full_name: fullName, phone },
      },
    });
    if (error) throw error;
    return data;
  },

  async signInWithGoogle(redirectPath = '/my-bookings') {
    if (!isSupabaseConfigured) {
      throw new Error('Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to client/.env.');
    }
    const safePath = getSafeRedirectPath(redirectPath, '/my-bookings');

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}${safePath}`,
        queryParams: {
          access_type: 'offline',
          prompt: 'select_account',
        },
      },
    });
    if (error) throw error;
    return data;
  },

  async resendVerificationEmail(email) {
    if (!isSupabaseConfigured) {
      throw new Error('Supabase is not configured yet.');
    }
    const { data, error } = await supabase.auth.resend({
      type: 'signup',
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/login`,
      },
    });
    if (error) throw error;
    return data;
  },

  async signIn({ email, password }) {
    if (!isSupabaseConfigured) {
      throw new Error('Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to client/.env.');
    }
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
    return data;
  },

  async signOut() {
    if (!isSupabaseConfigured) return;
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },

  async resetPassword(email) {
    if (!isSupabaseConfigured) {
      throw new Error('Supabase is not configured yet.');
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/login`,
    });
    if (error) throw error;
  },

  async getSession() {
    if (!isSupabaseConfigured) return null;
    const { data } = await supabase.auth.getSession();
    return data.session;
  },

  async getProfile(userId) {
    if (!isSupabaseConfigured || !userId) return null;
    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, username, email, phone, role, must_change_password, created_at')
      .eq('id', userId)
      .single();
    if (error) throw error;
    return data;
  },

  /**
   * Checks query/hash params for OAuth callback errors (e.g. user cancelled Google sign-in
   * or provider is not yet enabled in Supabase Dashboard).
   */
  getOAuthErrorFromUrl() {
    if (typeof window === 'undefined') return '';
    const search = new URLSearchParams(window.location.search);
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const code = search.get('error') || hash.get('error');
    const desc = search.get('error_description') || hash.get('error_description');
    if (!code && !desc) return '';
    const raw = (desc || code || '').replace(/\+/g, ' ');
    if (raw.toLowerCase().includes('access_denied') || raw.toLowerCase().includes('cancel')) {
      return 'Google sign-in was cancelled. You can try again or sign in with email.';
    }
    return raw;
  },
};
