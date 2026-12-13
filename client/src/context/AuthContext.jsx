import { createContext, useContext, useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../services/supabaseClient';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setUser(null);
      setAuthLoading(false);
      return;
    }

    let mounted = true;

    const loadProfile = async (session) => {
      if (!session?.user) {
        if (mounted) {
          setUser(null);
          setAuthLoading(false);
        }
        return;
      }

      try {
        const profile = await authService.getProfile(session.user.id);
        if (mounted) {
          setUser({
            id: session.user.id,
            name:
              profile?.full_name ||
              session.user.user_metadata?.full_name ||
              session.user.user_metadata?.name ||
              session.user.email,
            username: profile?.username || null,
            email: profile?.email || session.user.email,
            phone: profile?.phone || '',
            role: profile?.role || 'user',
            mustChangePassword: Boolean(profile?.must_change_password),
          });
        }
      } catch {
        // Safe default: never elevate to admin if profile lookup fails
        if (mounted) {
          setUser({
            id: session.user.id,
            name:
              session.user.user_metadata?.full_name ||
              session.user.user_metadata?.name ||
              session.user.email,
            username: null,
            email: session.user.email,
            phone: session.user.user_metadata?.phone || '',
            role: 'user',
            mustChangePassword: false,
          });
        }
      } finally {
        if (mounted) setAuthLoading(false);
      }
    };

    supabase.auth.getSession().then(({ data }) => loadProfile(data.session));

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      loadProfile(session);
    });

    return () => {
      mounted = false;
      listener?.subscription?.unsubscribe();
    };
  }, []);

  const signIn = async ({ email, password }) => {
    const res = await authService.signIn({ email, password });
    const profile = await authService.getProfile(res.user.id).catch(() => null);
    return {
      user: res.user,
      role: profile?.role || 'user',
    };
  };

  const signUp = async ({ fullName, email, phone, password }) => {
    return authService.signUp({ fullName, email, phone, password });
  };

  const signInWithGoogle = async (redirectPath) => {
    return authService.signInWithGoogle(redirectPath);
  };

  const resendVerificationEmail = async (email) => {
    return authService.resendVerificationEmail(email);
  };

  const logout = async () => {
    await authService.signOut();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        authLoading,
        isSupabaseConfigured,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'admin',
        signIn,
        signUp,
        signInWithGoogle,
        resendVerificationEmail,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
