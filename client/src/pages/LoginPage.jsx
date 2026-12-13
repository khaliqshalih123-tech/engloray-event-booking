import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Ticket,
  X,
} from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { GlowButton } from '../components/buttons/GlowButton';
import { LoginEventShowcase } from '../components/auth/LoginEventShowcase';
import { useAuth } from '../context/AuthContext';
import { authService, getSafeRedirectPath } from '../services/authService';
import { eventService } from '../services/eventService';

function GoogleIcon() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.52 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.83z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.94-2.9l-3.88-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.3A7.2 7.2 0 0 1 4.9 12c0-.8.14-1.57.38-2.3V6.6H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.4l4-3.1z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.34.6 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.6l4 3.1c.95-2.84 3.6-4.95 6.72-4.95z"
      />
    </svg>
  );
}

export default function LoginPage() {
  const { signIn, signInWithGoogle, logout, isAuthenticated, isAdmin, authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from;

  const [promoEvents, setPromoEvents] = useState([]);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const emailInputRef = useRef(null);

  const [mode, setMode] = useState('user'); // 'user' | 'admin'
  const [email, setEmail] = useState('');
  const [adminUsername, setAdminUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  // Redirect already-authenticated users away from /login (prevents loops after OAuth)
  useEffect(() => {
    if (authLoading || !isAuthenticated || submitting) return;
    const fallback = isAdmin ? '/admin' : '/my-bookings';
    const target = isAdmin ? '/admin' : getSafeRedirectPath(redirectTo, fallback);
    navigate(target, { replace: true });
  }, [authLoading, isAuthenticated, isAdmin, submitting, redirectTo, navigate]);

  useEffect(() => {
    const oauthErr = authService.getOAuthErrorFromUrl();
    if (oauthErr) {
      setError(oauthErr);
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  // Load live Supabase events for the interactive showcase carousel
  useEffect(() => {
    let active = true;
    eventService
      .listEvents()
      .then((list) => {
        if (active && list.length > 0) setPromoEvents(list);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMsg('');

    const isAdminMode = mode === 'admin';
    const rawId = (isAdminMode ? adminUsername : email).trim();

    if (!rawId) {
      setError(
        isAdminMode
          ? 'Please enter your admin username or email.'
          : 'Please enter a valid email address.'
      );
      return;
    }

    // Resolve admin username `engloray@2026` to configured email identity if provided via env
    let loginEmail = rawId;
    if (isAdminMode && rawId.toLowerCase() === 'engloray@2026') {
      const configuredAdminEmail = import.meta.env.VITE_ADMIN_EMAIL;
      if (!configuredAdminEmail) {
        setError(
          'Supabase Auth requires your real admin email address. Enter your admin email (e.g. your promoted profile email) or set VITE_ADMIN_EMAIL in client/.env.'
        );
        return;
      }
      loginEmail = configuredAdminEmail;
    } else if (!loginEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const { role } = await signIn({ email: loginEmail, password });

      if (isAdminMode && role !== 'admin') {
        await logout().catch(() => {});
        setError('Access denied: This account does not have admin privileges.');
        return;
      }

      if (selectedBooking?.redirectTo && role !== 'admin') {
        navigate(getSafeRedirectPath(selectedBooking.redirectTo, '/my-bookings'), { replace: true });
      } else if (redirectTo) {
        navigate(getSafeRedirectPath(redirectTo, role === 'admin' ? '/admin' : '/my-bookings'), { replace: true });
      } else {
        navigate(role === 'admin' ? '/admin' : '/my-bookings', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Invalid login credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    if (googleLoading || submitting || mode !== 'user') return;
    setError('');
    setInfoMsg('');
    setGoogleLoading(true);
    try {
      const target = getSafeRedirectPath(
        selectedBooking?.redirectTo || redirectTo,
        '/my-bookings'
      );
      await signInWithGoogle(target);
    } catch (err) {
      const msg = err?.message || '';
      if (msg.toLowerCase().includes('provider') || msg.toLowerCase().includes('google')) {
        setError(
          'Google OAuth is not yet enabled in Supabase Dashboard (Authentication → Providers → Google). Please sign in with email or configure Google OAuth first.'
        );
      } else {
        setError(msg || 'Google sign-in could not be started.');
      }
      setGoogleLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setError('');
    setInfoMsg('');
    if (!email.trim() || !email.includes('@')) {
      setError('Enter your registered email address first, then click Forgot password.');
      return;
    }
    try {
      await authService.resetPassword(email.trim());
      setInfoMsg('Password reset link sent to your email address.');
    } catch (err) {
      setError(err.message || 'Could not send reset email.');
    }
  };

  return (
    <Layout showFooter={false}>
      <section className="relative flex min-h-screen items-center overflow-x-hidden pt-20 pb-24">
        {/* Full-Bleed Couple Event Celebration Backdrop */}
        <div className="pointer-events-none absolute inset-0">
          <img
            src="/images/login-couple-event.jpg"
            alt="Couple celebrating at ENGLORAY live event"
            className="h-full w-full object-cover object-left"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#050814]/45 via-[#050814]/65 to-[#000000]/94" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#000000] via-transparent to-[#000000]/60" />
        </div>

        {/* Main Content Grid */}
        <div className="relative z-10 mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Left: Futuristic 3D Interactive Event Showcase + Carousel + Book Up Dropdown */}
          <div className="flex flex-col items-center justify-center lg:col-span-7">
            <LoginEventShowcase
              events={promoEvents}
              selectedBooking={selectedBooking}
              onSelectBooking={(booking) => {
                setSelectedBooking(booking);
                setMode('user');
                setTimeout(() => emailInputRef.current?.focus(), 120);
              }}
            />
          </div>

          {/* Right: Frosted Glass Login Card */}
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto w-full max-w-md lg:col-span-5 lg:ml-auto lg:mr-0"
          >
            <div className="relative overflow-hidden rounded-3xl border border-glow bg-[#050814]/82 p-7 shadow-[0_0_55px_rgba(168,85,247,0.28),0_0_30px_rgba(0,212,255,0.16)] backdrop-blur-2xl sm:p-8">
              <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#00D4FF] via-[#A855F7] to-transparent" />

              <div className="mb-6">
                {mode === 'admin' && (
                  <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-[#A855F7]/50 bg-[#A855F7]/15 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-[#C084FC]">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Admin Portal
                  </span>
                )}
                <h2 className="font-heading text-3xl font-bold text-white">
                  {mode === 'admin' ? 'Admin Sign In' : 'Welcome Back'}
                </h2>
                <p className="mt-1 text-sm text-[#94A3B8]">
                  {mode === 'admin'
                    ? 'Authorized administrator access only'
                    : selectedBooking
                    ? 'Sign in to complete your locked event booking'
                    : 'Sign in to continue to your account'}
                </p>
              </div>

              <AnimatePresence>
                {mode === 'user' && selectedBooking && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="mb-4 flex items-center justify-between gap-2.5 rounded-2xl border border-[#00D4FF]/50 bg-gradient-to-r from-[#00D4FF]/12 to-[#A855F7]/15 px-3.5 py-2.5"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#00D4FF]/20 text-[#00D4FF]">
                        <Ticket className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-white">
                          {selectedBooking.title}
                        </p>
                        <p className="truncate text-[10px] text-[#CBD5E1]">
                          {selectedBooking.qty}{' '}
                          {selectedBooking.qty === 1 ? 'pass' : 'passes'} • ₹
                          {Number(selectedBooking.total).toLocaleString('en-IN')} •{' '}
                          {selectedBooking.dateLabel}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedBooking(null)}
                      aria-label="Clear selected event"
                      className="rounded-full p-1 text-[#94A3B8] transition hover:bg-white/10 hover:text-white cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              {error && (
                <div className="mb-4 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-xs text-red-400">
                  {error}
                </div>
              )}
              {infoMsg && (
                <div className="mb-4 rounded-xl border border-[#00D4FF]/40 bg-[#00D4FF]/10 px-4 py-2.5 text-xs text-[#00D4FF]">
                  {infoMsg}
                </div>
              )}

              {mode === 'user' && (
                <>
                  <button
                    type="button"
                    onClick={handleGoogleSignIn}
                    disabled={googleLoading || submitting}
                    className="mb-4 flex w-full items-center justify-center gap-2.5 rounded-full border border-[#00D4FF]/35 bg-gradient-to-r from-[#0B1730]/90 via-[#0E1630]/90 to-[#191233]/90 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_0_20px_rgba(0,212,255,0.14)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#00D4FF]/80 hover:shadow-[0_0_24px_rgba(0,212,255,0.34),0_0_16px_rgba(168,85,247,0.24)] disabled:opacity-55 cursor-pointer"
                  >
                    {googleLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin text-[#00D4FF]" />
                    ) : (
                      <GoogleIcon />
                    )}
                    <span>
                      {googleLoading ? 'Connecting to Google...' : 'Continue with Google'}
                    </span>
                  </button>

                  <div className="mb-4 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#94A3B8]">
                    <span className="h-px flex-1 bg-gradient-to-r from-transparent via-white/15 to-white/10" />
                    <span>or with email</span>
                    <span className="h-px flex-1 bg-gradient-to-l from-transparent via-white/15 to-white/10" />
                  </div>
                </>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#CBD5E1]">
                    {mode === 'admin' ? 'Admin Username / Email' : 'Email Address'}
                  </label>
                  <div className="flex items-center gap-2.5 rounded-xl border border-subtle bg-[#000000]/65 px-3.5 py-3 transition-colors focus-within:border-[#00D4FF]">
                    {mode === 'admin' ? (
                      <ShieldCheck className="h-4 w-4 text-[#A855F7]" />
                    ) : (
                      <Mail className="h-4 w-4 text-[#00D4FF]" />
                    )}
                    <input
                      ref={emailInputRef}
                      id={mode === 'admin' ? 'admin-username' : 'login-email'}
                      name={mode === 'admin' ? 'adminUsername' : 'email'}
                      type={mode === 'admin' ? 'text' : 'email'}
                      autoComplete="username"
                      value={mode === 'admin' ? adminUsername : email}
                      onChange={(e) =>
                        mode === 'admin'
                          ? setAdminUsername(e.target.value)
                          : setEmail(e.target.value)
                      }
                      placeholder={
                        mode === 'admin' ? 'engloray@2026 or admin email' : 'you@example.com'
                      }
                      className="w-full bg-transparent text-sm text-white placeholder:text-[#64748B] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#CBD5E1]">
                    Password
                  </label>
                  <div className="flex items-center gap-2.5 rounded-xl border border-subtle bg-[#000000]/65 px-3.5 py-3 transition-colors focus-within:border-[#A855F7]">
                    <Lock className="h-4 w-4 text-[#A855F7]" />
                    <input
                      id="login-password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-transparent text-sm text-white placeholder:text-[#64748B] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="text-[#94A3B8] hover:text-white cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1 text-xs">
                  <label className="flex items-center gap-2 text-[#CBD5E1] cursor-pointer">
                    <input
                      id="login-remember"
                      name="remember"
                      type="checkbox"
                      checked={remember}
                      onChange={(e) => setRemember(e.target.checked)}
                      className="accent-[#00D4FF]"
                    />
                    <span>Remember me</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    className="font-medium text-[#00D4FF] hover:text-[#A855F7] hover:underline cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>

                <GlowButton
                  type="submit"
                  disabled={submitting}
                  icon={submitting ? Loader2 : ArrowRight}
                  className="mt-2 w-full"
                >
                  {submitting
                    ? 'Signing in...'
                    : mode === 'admin'
                    ? 'Sign In as Admin'
                    : selectedBooking
                    ? `Sign In & Book (${selectedBooking.qty} ${selectedBooking.qty === 1 ? 'Pass' : 'Passes'})`
                    : 'Sign In'}
                </GlowButton>
              </form>

              <p className="mt-5 text-center text-xs text-[#94A3B8]">
                New to ENGLORAY?{' '}
                <Link
                  to="/register"
                  className="font-semibold text-[#A855F7] hover:text-[#00D4FF] hover:underline"
                >
                  Create an account
                </Link>
              </p>

              {/* Dedicated Admin Login Switch Button */}
              <div className="mt-5 border-t border-subtle pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setMode((m) => (m === 'admin' ? 'user' : 'admin'));
                    setError('');
                    setInfoMsg('');
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-full border border-[#A855F7]/50 bg-[#A855F7]/10 px-4 py-2.5 text-xs font-semibold text-[#E9D5FF] transition-all hover:border-[#00D4FF] hover:bg-[#3B82F6]/20 hover:text-white cursor-pointer"
                >
                  <ShieldCheck className="h-4 w-4 text-[#A855F7]" />
                  <span>
                    {mode === 'admin' ? '← Back to User Login' : 'Admin Login'}
                  </span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </Layout>
  );
}
