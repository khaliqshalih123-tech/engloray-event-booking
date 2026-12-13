import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { isSupabaseConfigured } from '../../services/supabaseClient';

export function ProtectedRoute({ children }) {
  const { isAuthenticated, authLoading } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-main text-secondary">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#00D4FF]/30 border-t-[#00D4FF]" />
      </div>
    );
  }

  // Enforce strict redirect when connected to live Supabase Auth
  if (isSupabaseConfigured && !isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return children;
}

export function AdminRoute({ children }) {
  const { isAuthenticated, isAdmin, authLoading } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-main text-secondary">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#A855F7]/30 border-t-[#A855F7]" />
      </div>
    );
  }

  if (isSupabaseConfigured) {
    if (!isAuthenticated) {
      return <Navigate to="/login" state={{ from: location.pathname }} replace />;
    }
    if (!isAdmin) {
      return <Navigate to="/my-bookings" replace />;
    }
  }

  return children;
}
