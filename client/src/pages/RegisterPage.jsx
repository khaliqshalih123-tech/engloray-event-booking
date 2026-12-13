import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  CalendarCheck2,
  Check,
  CheckCircle2,
  Compass,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  MailCheck,
  Phone,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Ticket,
  User,
  Zap,
} from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { GlowButton } from '../components/buttons/GlowButton';
import { VipMemberPass } from '../components/auth/VipMemberPass';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const normalizeIndianPhone = (raw) => {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits;
};

const isValidIndianPhone = (raw) => /^[6-9]\d{9}$/.test(normalizeIndianPhone(raw));

const PASSWORD_CHECKS = [
  { key: 'length', label: 'Min 8 characters', test: (p) => p.length >= 8 },
  { key: 'upper', label: 'Uppercase letter', test: (p) => /[A-Z]/.test(p) },
  { key: 'lower', label: 'Lowercase letter', test: (p) => /[a-z]/.test(p) },
  { key: 'number', label: 'Number (0-9)', test: (p) => /\d/.test(p) },
  { key: 'special', label: 'Special char (!@#$...)', test: (p) => /[^A-Za-z0-9]/.test(p) },
];

const HERO_HIGHLIGHTS = [
  { label: 'EXPLORE EVENTS', icon: Compass },
  { label: 'INSTANT BOOKING', icon: Zap },
  { label: 'DIGITAL QR TICKETS', icon: QrCode },
];

const TRUST_ITEMS = [
  { label: 'SECURE ACCOUNT', icon: ShieldCheck },
  { label: 'QR TICKET PROTECTION', icon: Ticket },
  { label: 'EASY EVENT BOOKING', icon: CalendarCheck2 },
];

const FLOATING_PARTICLES = [
  { top: '16%', left: '12%', size: 4, color: '#00D4FF', dur: '6.2s', delay: '0s' },
  { top: '28%', left: '24%', size: 3, color: '#A855F7', dur: '7.4s', delay: '1.1s' },
  { top: '42%', left: '8%', size: 5, color: '#00D4FF', dur: '8.1s', delay: '0.6s' },
  { top: '58%', left: '19%', size: 3.5, color: '#E0F2FE', dur: '6.8s', delay: '2.0s' },
  { top: '72%', left: '14%', size: 4, color: '#A855F7', dur: '7.2s', delay: '1.4s' },
  { top: '22%', left: '54%', size: 3, color: '#00D4FF', dur: '6.5s', delay: '0.8s' },
  { top: '34%', left: '72%', size: 4.5, color: '#C084FC', dur: '7.8s', delay: '0.3s' },
  { top: '52%', left: '62%', size: 3, color: '#00D4FF', dur: '6.9s', delay: '1.8s' },
  { top: '66%', left: '82%', size: 4, color: '#A855F7', dur: '8.4s', delay: '0.9s' },
  { top: '78%', left: '46%', size: 3.5, color: '#00D4FF', dur: '7.0s', delay: '2.3s' },
  { top: '14%', left: '86%', size: 3, color: '#E0F2FE', dur: '6.4s', delay: '1.5s' },
  { top: '48%', left: '90%', size: 4, color: '#A855F7', dur: '7.6s', delay: '0.4s' },
];

const formContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.055, delayChildren: 0.1 },
  },
};

const formItemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.38, ease: [0.22, 1, 0.36, 1] },
  },
};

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

export default function RegisterPage() {
  const { signUp, signInWithGoogle, resendVerificationEmail, isAuthenticated, isAdmin, authLoading } = useAuth();
  const navigate = useNavigate();

  // Redirect already-authenticated users away from /register (prevents loops after OAuth)
  useEffect(() => {
    if (authLoading || !isAuthenticated) return;
    navigate(isAdmin ? '/admin' : '/my-bookings', { replace: true });
  }, [authLoading, isAuthenticated, isAdmin, navigate]);

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    terms: false,
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');

  // Verification-pending state
  const [verificationEmail, setVerificationEmail] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);
  const [resending, setResending] = useState(false);
  const [resendMsg, setResendMsg] = useState('');

  // Subtle cinematic parallax & cursor-reactive lighting for left panel
  const heroPanelRef = useRef(null);
  const [cursorSpot, setCursorSpot] = useState({ x: 50, y: 40, active: false });
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [cardSpot, setCardSpot] = useState({ x: 50, y: 30, active: false });
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const onChange = (e) => setPrefersReducedMotion(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  const handleHeroPointerMove = (e) => {
    if (prefersReducedMotion || !heroPanelRef.current) return;
    const rect = heroPanelRef.current.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 100;
    const py = ((e.clientY - rect.top) / rect.height) * 100;
    setCursorSpot({ x: px, y: py, active: true });
    setParallax({
      x: ((px - 50) / 50) * -8,
      y: ((py - 50) / 50) * -6,
    });
  };

  const handleHeroPointerLeave = () => {
    setCursorSpot((prev) => ({ ...prev, active: false }));
    setParallax({ x: 0, y: 0 });
  };

  const handleCardPointerMove = (e) => {
    if (prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setCardSpot({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
      active: true,
    });
  };

  const handleCardPointerLeave = () => {
    setCardSpot((prev) => ({ ...prev, active: false }));
  };

  useEffect(() => {
    const oauthErr = authService.getOAuthErrorFromUrl();
    if (oauthErr) {
      setError(oauthErr);
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  useEffect(() => {
    if (resendCooldown <= 0) return undefined;
    const t = setTimeout(() => setResendCooldown((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendCooldown]);

  const passwordStatus = useMemo(() => {
    const checks = PASSWORD_CHECKS.map((rule) => ({
      ...rule,
      passed: rule.test(form.password),
    }));
    const score = checks.filter((c) => c.passed).length;
    let label = 'Weak';
    let colorClass = 'text-red-400';
    let barClass = 'bg-red-500';
    if (score >= 5) {
      label = 'Strong';
      colorClass = 'text-emerald-300';
      barClass = 'bg-gradient-to-r from-[#00D4FF] to-emerald-400';
    } else if (score >= 3) {
      label = 'Medium';
      colorClass = 'text-amber-300';
      barClass = 'bg-gradient-to-r from-amber-500 to-yellow-300';
    }
    return { checks, score, label, colorClass, barClass };
  }, [form.password]);

  const handleChange = (field) => (e) => {
    const val = field === 'terms' ? e.target.checked : e.target.value;
    setForm((prev) => ({ ...prev, [field]: val }));
    setFieldErrors((prev) => (prev[field] ? { ...prev, [field]: '' } : prev));
    if (error) setError('');
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      errs.name = 'Full name must be at least 2 characters.';
    }
    if (!EMAIL_REGEX.test(form.email.trim())) {
      errs.email = 'Please enter a valid email address.';
    }
    if (!isValidIndianPhone(form.phone)) {
      errs.phone = 'Enter a valid 10-digit Indian mobile number (starts with 6–9).';
    }
    if (passwordStatus.score < 5) {
      errs.password = 'Password must meet all 5 security requirements below.';
    }
    if (form.password !== form.confirmPassword) {
      errs.confirmPassword = 'Passwords do not match.';
    }
    if (!form.terms) {
      errs.terms = 'Please accept the Terms & Conditions to continue.';
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError('');

    if (!validate()) return;

    setSubmitting(true);
    try {
      const normalizedEmail = form.email.trim().toLowerCase();
      const formattedPhone = `+91 ${normalizeIndianPhone(form.phone)}`;
      const data = await signUp({
        fullName: form.name.trim(),
        email: normalizedEmail,
        phone: formattedPhone,
        password: form.password,
      });

      if (data?.session) {
        navigate('/my-bookings', { replace: true });
      } else {
        setVerificationEmail(normalizedEmail);
        setResendCooldown(60);
      }
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    if (googleLoading || submitting) return;
    setError('');
    setGoogleLoading(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      const msg = err?.message || '';
      if (msg.toLowerCase().includes('provider') || msg.toLowerCase().includes('google')) {
        setError(
          'Google OAuth is not yet enabled in Supabase Dashboard (Authentication → Providers → Google). Please sign up with email or ask the admin to enable Google OAuth.'
        );
      } else {
        setError(msg || 'Google sign-in could not be started.');
      }
      setGoogleLoading(false);
    }
  };

  const handleResend = async () => {
    if (resending || resendCooldown > 0 || !verificationEmail) return;
    setResending(true);
    setResendMsg('');
    setError('');
    try {
      await resendVerificationEmail(verificationEmail);
      setResendMsg('Verification link sent again! Check your inbox and spam folder.');
      setResendCooldown(60);
    } catch (err) {
      setError(err.message || 'Could not resend verification email. Please try again later.');
    } finally {
      setResending(false);
    }
  };

  return (
    <Layout showFooter={false}>
      <div className="flex min-h-screen flex-col overflow-x-clip bg-[#02040D] pt-18 lg:flex-row">
        {/* Left Cinematic VIP Portal Hero Panel */}
        <div
          ref={heroPanelRef}
          onMouseMove={handleHeroPointerMove}
          onMouseLeave={handleHeroPointerLeave}
          className="on-dark relative flex min-h-[560px] w-full flex-col justify-between overflow-hidden border-b border-subtle bg-[#02040D] lg:min-h-[calc(100vh-4.5rem)] lg:w-[54%] lg:border-r lg:border-b-0"
        >
          {/* Full-bleed neon VIP portal image fitted cleanly with subtle mouse parallax */}
          <div
            style={{
              transform: prefersReducedMotion
                ? 'none'
                : `translate3d(${parallax.x}px, ${parallax.y}px, 0) scale(1.04)`,
            }}
            className="pointer-events-none absolute inset-0 transition-transform duration-500 ease-out will-change-transform"
          >
            <img
              src="/images/signup-vip-portal.jpg"
              alt="Couple stepping through a neon VIP portal into a live festival arena"
              className="h-full w-full object-cover object-center"
            />
          </div>

          {/* Moving Arena Spotlight Beams */}
          {!prefersReducedMotion && (
            <>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 left-[10%] h-[420px] w-[220px] origin-top rounded-full bg-gradient-to-b from-[#00D4FF]/28 via-[#00D4FF]/8 to-transparent blur-3xl"
                style={{ animation: 'vip-spotlight-left 9s ease-in-out infinite' }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 right-[12%] h-[420px] w-[240px] origin-top rounded-full bg-gradient-to-b from-[#A855F7]/28 via-[#A855F7]/8 to-transparent blur-3xl"
                style={{ animation: 'vip-spotlight-right 11s ease-in-out infinite' }}
              />
            </>
          )}

          {/* Atmospheric Drifting Cyan/Violet Smoke Clouds */}
          {!prefersReducedMotion && (
            <>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-16 -left-16 h-64 w-[70%] rounded-full bg-gradient-to-r from-[#00D4FF]/22 via-[#3B82F6]/16 to-transparent blur-3xl"
                style={{ animation: 'vip-smoke-drift 13s ease-in-out infinite' }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-14 -right-12 h-64 w-[65%] rounded-full bg-gradient-to-l from-[#A855F7]/26 via-[#6D28D9]/18 to-transparent blur-3xl"
                style={{ animation: 'vip-smoke-drift 15s ease-in-out infinite reverse' }}
              />
            </>
          )}

          {/* Floating Glowing Neon Particles */}
          {!prefersReducedMotion && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
              {FLOATING_PARTICLES.map((pt, i) => (
                <span
                  key={i}
                  style={{
                    top: pt.top,
                    left: pt.left,
                    width: pt.size,
                    height: pt.size,
                    backgroundColor: pt.color,
                    boxShadow: `0 0 12px ${pt.color}`,
                    animation: `vip-particle-float ${pt.dur} ease-in-out ${pt.delay} infinite`,
                  }}
                  className="absolute rounded-full opacity-80"
                />
              ))}
            </div>
          )}

          {/* Cursor-reactive cyan/purple spotlight */}
          {!prefersReducedMotion && (
            <div
              aria-hidden="true"
              style={{
                background: `radial-gradient(460px circle at ${cursorSpot.x}% ${cursorSpot.y}%, rgba(0,212,255,0.18), rgba(168,85,247,0.12) 42%, transparent 72%)`,
                opacity: cursorSpot.active ? 1 : 0,
              }}
              className="pointer-events-none absolute inset-0 transition-opacity duration-300"
            />
          )}

          {/* Cinematic Vignette & Bottom Readability Fade */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#02040D] via-[#02040D]/28 to-[#050814]/35" />
          <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-24 bg-gradient-to-l from-[#02040D]/90 to-transparent lg:block" />

          {/* Top Row: VIP Tag + Floating Holographic Membership Pass */}
          <div className="relative z-10 flex items-start justify-between px-6 pt-8 sm:px-10 lg:px-12 lg:pt-12">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#00D4FF]/50 bg-[#050814]/80 px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-[#00D4FF] shadow-[0_0_20px_rgba(0,212,255,0.22)] backdrop-blur-md sm:text-[11px]"
            >
              <Sparkles className="h-3 w-3" />
              <span>VIP MEMBERSHIP</span>
            </motion.div>

            {/* Floating Holographic 3D ENGLORAY VIP Pass */}
            <div className="hidden sm:block sm:mt-4 lg:mt-8 lg:mr-2 xl:mr-6">
              <VipMemberPass prefersReducedMotion={prefersReducedMotion} />
            </div>
          </div>

          {/* Mobile-only compact centered pass */}
          <div className="relative z-10 my-4 flex justify-center sm:hidden">
            <VipMemberPass prefersReducedMotion={prefersReducedMotion} />
          </div>

          {/* Bottom Content: Animated Gradient Headline + Feature Badges */}
          <div className="relative z-10 w-full px-6 pb-8 pt-6 sm:px-10 sm:pb-10 lg:px-12 lg:pb-11">
            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.1 }}
              className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.28em] text-[#E0F2FE]/90"
            >
              ENGLORAY • YOUR MOMENT. YOUR EXPERIENCE.
            </motion.p>

            {/* Masked animated display headline */}
            <h2 className="font-heading font-black italic uppercase leading-[0.94] tracking-tight text-white">
              <span className="block overflow-hidden">
                <motion.span
                  initial={prefersReducedMotion ? false : { y: '105%' }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  className="block text-xl sm:text-2xl lg:text-[1.75rem]"
                >
                  Your Next
                </motion.span>
              </span>
              <span className="block overflow-hidden">
                <motion.span
                  initial={prefersReducedMotion ? false : { y: '105%' }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.65, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                  className="block bg-gradient-to-r from-[#00D4FF] via-[#7DD3FC] via-[#C084FC] to-[#A855F7] bg-[length:200%_auto] bg-clip-text text-[2rem] text-transparent drop-shadow-[0_0_24px_rgba(0,212,255,0.35)] sm:text-[2.65rem] lg:text-[3.05rem] xl:text-[3.4rem]"
                  style={
                    prefersReducedMotion
                      ? undefined
                      : { animation: 'gradient-shift 5s linear infinite' }
                  }
                >
                  Unforgettable
                </motion.span>
              </span>
              <span className="block overflow-hidden">
                <motion.span
                  initial={prefersReducedMotion ? false : { y: '105%' }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.7, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  className="block text-xl sm:text-[1.7rem] lg:text-[2rem]"
                >
                  Moment Starts{' '}
                  <span
                    className="bg-gradient-to-r from-[#A855F7] via-[#00D4FF] to-[#A855F7] bg-[length:200%_auto] bg-clip-text text-transparent"
                    style={
                      prefersReducedMotion
                        ? undefined
                        : { animation: 'gradient-shift 4.5s linear infinite' }
                    }
                  >
                    Here
                  </span>
                </motion.span>
              </span>
            </h2>

            {/* Glowing underline accent */}
            <motion.div
              initial={prefersReducedMotion ? false : { scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.28 }}
              className="mt-3 h-[2px] w-48 origin-left rounded-full bg-gradient-to-r from-[#00D4FF] via-[#A855F7] to-transparent shadow-[0_0_12px_rgba(0,212,255,0.65)] sm:w-64"
            />

            {/* 3 Elegant Glowing Feature Badges */}
            <div className="mt-5 flex flex-wrap gap-2.5">
              {HERO_HIGHLIGHTS.map((item, idx) => {
                const Icon = item.icon;
                const isExplore = item.label === 'EXPLORE EVENTS';
                const isInstant = item.label === 'INSTANT BOOKING';
                const pillContent = (
                  <>
                    <motion.span
                      animate={prefersReducedMotion ? undefined : { y: [0, -2, 0] }}
                      transition={{
                        duration: 2.8,
                        repeat: Infinity,
                        delay: idx * 0.35,
                        ease: 'easeInOut',
                      }}
                      className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#00D4FF]/15 text-[#00D4FF]"
                    >
                      <Icon className="h-3 w-3" />
                    </motion.span>
                    <span>
                      {item.label
                        .toLowerCase()
                        .replace(/\b\w/g, (c) => c.toUpperCase())
                        .replace('Qr', 'QR')}
                    </span>
                  </>
                );
                const pillClasses =
                  'inline-flex items-center gap-2 rounded-full border border-[#00D4FF]/35 bg-[#050814]/82 px-3.5 py-1.5 text-[11px] font-semibold tracking-wide text-white shadow-[0_0_18px_rgba(0,212,255,0.14)] backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-[#00D4FF]/80 hover:bg-[#00D4FF]/15 hover:shadow-[0_0_22px_rgba(0,212,255,0.35)]';

                return (
                  <motion.div
                    key={item.label}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.32 + idx * 0.08, duration: 0.42 }}
                  >
                    {isExplore ? (
                      <Link to="/events" className={pillClasses}>
                        {pillContent}
                      </Link>
                    ) : isInstant ? (
                      <button
                        type="button"
                        onClick={() => document.getElementById('register-name')?.focus()}
                        className={`${pillClasses} cursor-pointer`}
                      >
                        {pillContent}
                      </button>
                    ) : (
                      <span className={pillClasses}>{pillContent}</span>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Glassmorphism VIP Registration Card */}
        <div className="relative flex flex-1 items-center justify-center overflow-hidden px-4 py-8 sm:px-8 lg:px-10 lg:py-8">
          {/* Ambient neon backdrop behind card */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-[#A855F7]/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-[#00D4FF]/18 blur-3xl"
          />

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            onMouseMove={handleCardPointerMove}
            onMouseLeave={handleCardPointerLeave}
            className="vip-neon-border-card relative w-full max-w-[460px] rounded-3xl bg-[#070B19]/88 p-6 shadow-[0_0_55px_rgba(168,85,247,0.24),0_0_30px_rgba(0,212,255,0.16)] backdrop-blur-2xl sm:p-7"
          >
            {/* Subtle cursor-responsive radial sheen inside the card */}
            {!prefersReducedMotion && (
              <div
                aria-hidden="true"
                style={{
                  background: `radial-gradient(360px circle at ${cardSpot.x}% ${cardSpot.y}%, rgba(0,212,255,0.1), rgba(168,85,247,0.08) 42%, transparent 72%)`,
                  opacity: cardSpot.active ? 1 : 0,
                }}
                className="pointer-events-none absolute inset-0 rounded-3xl transition-opacity duration-300"
              />
            )}

            <div className="relative z-10">
              <AnimatePresence mode="wait">
                {verificationEmail ? (
                  <motion.div
                    key="verify-pending"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="py-4 text-center"
                  >
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#00D4FF]/40 bg-gradient-to-br from-[#00D4FF]/20 to-[#A855F7]/20 text-[#00D4FF] shadow-[0_0_24px_rgba(0,212,255,0.28)]">
                      <MailCheck className="h-8 w-8" />
                    </div>
                    <h1 className="mt-5 font-heading text-2xl font-bold text-main">
                      Verify Your Email
                    </h1>
                    <p className="mt-2 text-sm text-secondary">
                      We sent a confirmation link to{' '}
                      <span className="font-semibold text-[#00D4FF]">{verificationEmail}</span>.
                      Verify your email before booking events.
                    </p>

                    {error && (
                      <div role="alert" className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-xs text-red-300">
                        {error}
                      </div>
                    )}
                    {resendMsg && (
                      <div className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-300">
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        <span>{resendMsg}</span>
                      </div>
                    )}

                    <div className="mt-6 space-y-3">
                      <button
                        type="button"
                        onClick={handleResend}
                        disabled={resending || resendCooldown > 0}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#00D4FF]/40 bg-[#00D4FF]/10 px-5 py-3 text-sm font-semibold text-[#00D4FF] transition-colors hover:bg-[#00D4FF]/20 disabled:cursor-not-allowed disabled:opacity-55 cursor-pointer"
                      >
                        <RefreshCw className={`h-4 w-4 ${resending ? 'animate-spin' : ''}`} />
                        {resendCooldown > 0
                          ? `Resend email in ${resendCooldown}s`
                          : resending
                          ? 'Sending...'
                          : 'Resend Verification Email'}
                      </button>
                      <Link to="/login" className="block">
                        <GlowButton icon={ArrowRight} className="w-full">
                          Go to Login
                        </GlowButton>
                      </Link>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="register-form"
                    variants={formContainerVariants}
                    initial={prefersReducedMotion ? false : 'hidden'}
                    animate="visible"
                    exit={{ opacity: 0 }}
                  >
                    <motion.div variants={formItemVariants}>
                      <h1 className="font-heading text-3xl font-bold tracking-tight text-white">
                        Create Account
                      </h1>
                      <p className="mt-1 text-sm text-[#94A3B8]">
                        Join ENGLORAY today
                      </p>
                    </motion.div>

                    {error && (
                      <div
                        role="alert"
                        className="mt-3.5 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-xs leading-relaxed text-red-300"
                      >
                        {error}
                      </div>
                    )}

                    {/* Continue with Google (real Supabase OAuth) with interactive neon glow */}
                    <motion.div variants={formItemVariants} className="mt-4">
                      <button
                        type="button"
                        onClick={handleGoogleSignIn}
                        disabled={googleLoading || submitting}
                        className="group relative flex w-full items-center justify-center gap-2.5 overflow-hidden rounded-full border border-[#00D4FF]/35 bg-gradient-to-r from-[#0B1730]/90 via-[#0E1630]/90 to-[#191233]/90 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_0_20px_rgba(0,212,255,0.14)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#00D4FF]/80 hover:shadow-[0_0_26px_rgba(0,212,255,0.38),0_0_18px_rgba(168,85,247,0.28)] disabled:opacity-55 cursor-pointer"
                      >
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/12 to-transparent transition-transform duration-700 group-hover:translate-x-full"
                        />
                        {googleLoading ? (
                          <Loader2 className="h-4 w-4 animate-spin text-[#00D4FF]" />
                        ) : (
                          <GoogleIcon />
                        )}
                        <span>{googleLoading ? 'Connecting to Google...' : 'Continue with Google'}</span>
                      </button>
                    </motion.div>

                    <motion.div
                      variants={formItemVariants}
                      className="my-3.5 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#94A3B8]"
                    >
                      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-white/15 to-white/10" />
                      <span>or with email</span>
                      <span className="h-px flex-1 bg-gradient-to-l from-transparent via-white/15 to-white/10" />
                    </motion.div>

                    <form onSubmit={handleSubmit} noValidate className="space-y-3">
                      {/* Full Name */}
                      <motion.div variants={formItemVariants}>
                        <label htmlFor="register-name" className="mb-1 block text-xs font-medium text-[#CBD5E1]">
                          Full Name
                        </label>
                        <div className={`flex items-center gap-2.5 rounded-xl border bg-[#030612]/80 px-3.5 py-2.5 transition-all duration-200 hover:border-[#00D4FF]/45 ${fieldErrors.name ? 'border-red-500/70' : 'border-white/12 focus-within:border-[#00D4FF] focus-within:shadow-[0_0_16px_rgba(0,212,255,0.22)]'}`}>
                          <User className="h-4 w-4 shrink-0 text-[#00D4FF]" />
                          <input
                            id="register-name"
                            name="fullName"
                            type="text"
                            required
                            autoComplete="name"
                            aria-invalid={Boolean(fieldErrors.name)}
                            value={form.name}
                            onChange={handleChange('name')}
                            placeholder="Your Full Name"
                            className="w-full bg-transparent text-sm text-white placeholder:text-[#64748B] focus:outline-none"
                          />
                        </div>
                        {fieldErrors.name && (
                          <p className="mt-1 text-[11px] text-red-400" role="alert">{fieldErrors.name}</p>
                        )}
                      </motion.div>

                      {/* Email */}
                      <motion.div variants={formItemVariants}>
                        <label htmlFor="register-email" className="mb-1 block text-xs font-medium text-[#CBD5E1]">
                          Email Address
                        </label>
                        <div className={`flex items-center gap-2.5 rounded-xl border bg-[#030612]/80 px-3.5 py-2.5 transition-all duration-200 hover:border-[#00D4FF]/45 ${fieldErrors.email ? 'border-red-500/70' : 'border-white/12 focus-within:border-[#00D4FF] focus-within:shadow-[0_0_16px_rgba(0,212,255,0.22)]'}`}>
                          <Mail className="h-4 w-4 shrink-0 text-[#00D4FF]" />
                          <input
                            id="register-email"
                            name="email"
                            type="email"
                            required
                            autoComplete="email"
                            aria-invalid={Boolean(fieldErrors.email)}
                            value={form.email}
                            onChange={handleChange('email')}
                            placeholder="you@example.com"
                            className="w-full bg-transparent text-sm text-white placeholder:text-[#64748B] focus:outline-none"
                          />
                        </div>
                        {fieldErrors.email && (
                          <p className="mt-1 text-[11px] text-red-400" role="alert">{fieldErrors.email}</p>
                        )}
                      </motion.div>

                      {/* Phone */}
                      <motion.div variants={formItemVariants}>
                        <label htmlFor="register-phone" className="mb-1 block text-xs font-medium text-[#CBD5E1]">
                          Phone Number (India)
                        </label>
                        <div className={`flex items-center gap-2.5 rounded-xl border bg-[#030612]/80 px-3.5 py-2.5 transition-all duration-200 hover:border-[#00D4FF]/45 ${fieldErrors.phone ? 'border-red-500/70' : 'border-white/12 focus-within:border-[#00D4FF] focus-within:shadow-[0_0_16px_rgba(0,212,255,0.22)]'}`}>
                          <Phone className="h-4 w-4 shrink-0 text-[#00D4FF]" />
                          <input
                            id="register-phone"
                            name="phone"
                            type="tel"
                            required
                            autoComplete="tel"
                            aria-invalid={Boolean(fieldErrors.phone)}
                            value={form.phone}
                            onChange={handleChange('phone')}
                            placeholder="+91 98765 43210"
                            className="w-full bg-transparent text-sm text-white placeholder:text-[#64748B] focus:outline-none"
                          />
                        </div>
                        {fieldErrors.phone && (
                          <p className="mt-1 text-[11px] text-red-400" role="alert">{fieldErrors.phone}</p>
                        )}
                      </motion.div>

                      {/* Passwords */}
                      <motion.div variants={formItemVariants} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label htmlFor="register-password" className="mb-1 block text-xs font-medium text-[#CBD5E1]">
                            Password
                          </label>
                          <div className={`flex items-center gap-2 rounded-xl border bg-[#030612]/80 px-3 py-2.5 transition-all duration-200 hover:border-[#A855F7]/50 ${fieldErrors.password ? 'border-red-500/70' : 'border-white/12 focus-within:border-[#A855F7] focus-within:shadow-[0_0_16px_rgba(168,85,247,0.25)]'}`}>
                            <Lock className="h-4 w-4 shrink-0 text-[#A855F7]" />
                            <input
                              id="register-password"
                              name="password"
                              type={showPass ? 'text' : 'password'}
                              required
                              autoComplete="new-password"
                              aria-invalid={Boolean(fieldErrors.password)}
                              value={form.password}
                              onChange={handleChange('password')}
                              placeholder="••••••••"
                              className="w-full bg-transparent text-sm text-white placeholder:text-[#64748B] focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPass((s) => !s)}
                              aria-label={showPass ? 'Hide password' : 'Show password'}
                              className="text-[#94A3B8] hover:text-white cursor-pointer"
                            >
                              {showPass ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                            </button>
                          </div>
                        </div>

                        <div>
                          <label htmlFor="register-confirm-password" className="mb-1 block text-xs font-medium text-[#CBD5E1]">
                            Confirm Password
                          </label>
                          <div className={`flex items-center gap-2 rounded-xl border bg-[#030612]/80 px-3 py-2.5 transition-all duration-200 hover:border-[#A855F7]/50 ${fieldErrors.confirmPassword ? 'border-red-500/70' : 'border-white/12 focus-within:border-[#A855F7] focus-within:shadow-[0_0_16px_rgba(168,85,247,0.25)]'}`}>
                            <Lock className="h-4 w-4 shrink-0 text-[#A855F7]" />
                            <input
                              id="register-confirm-password"
                              name="confirmPassword"
                              type={showConfirmPass ? 'text' : 'password'}
                              required
                              autoComplete="new-password"
                              aria-invalid={Boolean(fieldErrors.confirmPassword)}
                              value={form.confirmPassword}
                              onChange={handleChange('confirmPassword')}
                              placeholder="••••••••"
                              className="w-full bg-transparent text-sm text-white placeholder:text-[#64748B] focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => setShowConfirmPass((s) => !s)}
                              aria-label={showConfirmPass ? 'Hide confirm password' : 'Show confirm password'}
                              className="text-[#94A3B8] hover:text-white cursor-pointer"
                            >
                              {showConfirmPass ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                            </button>
                          </div>
                        </div>
                      </motion.div>

                      {(fieldErrors.password || fieldErrors.confirmPassword) && (
                        <div className="space-y-0.5">
                          {fieldErrors.password && (
                            <p className="text-[11px] text-red-400" role="alert">{fieldErrors.password}</p>
                          )}
                          {fieldErrors.confirmPassword && (
                            <p className="text-[11px] text-red-400" role="alert">{fieldErrors.confirmPassword}</p>
                          )}
                        </div>
                      )}

                      {/* Password Strength Indicator + Checklist */}
                      {form.password.length > 0 && (
                        <div className="rounded-xl border border-white/10 bg-black/45 p-3">
                          <div className="mb-1.5 flex items-center justify-between text-[11px]">
                            <span className="text-[#94A3B8]">Password strength</span>
                            <span className={`font-semibold ${passwordStatus.colorClass}`}>
                              {passwordStatus.label}
                            </span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${(passwordStatus.score / 5) * 100}%` }}
                              transition={{ duration: 0.25 }}
                              className={`h-full rounded-full ${passwordStatus.barClass}`}
                            />
                          </div>
                          <div className="mt-2.5 grid grid-cols-1 gap-1 sm:grid-cols-2">
                            {passwordStatus.checks.map((rule) => (
                              <div
                                key={rule.key}
                                className={`flex items-center gap-1.5 text-[10px] ${
                                  rule.passed ? 'text-emerald-300' : 'text-[#94A3B8]'
                                }`}
                              >
                                <Check className={`h-3 w-3 shrink-0 ${rule.passed ? 'opacity-100' : 'opacity-30'}`} />
                                <span>{rule.label}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Terms */}
                      <motion.div variants={formItemVariants}>
                        <label className="flex items-start gap-2 text-xs text-[#CBD5E1] cursor-pointer">
                          <input
                            id="register-terms"
                            name="terms"
                            type="checkbox"
                            checked={form.terms}
                            onChange={handleChange('terms')}
                            className="mt-0.5 accent-[#00D4FF]"
                          />
                          <span>
                            I agree to the{' '}
                            <span className="font-medium text-[#C084FC]">Terms &amp; Conditions</span>
                          </span>
                        </label>
                        {fieldErrors.terms && (
                          <p className="mt-1 text-[11px] text-red-400" role="alert">{fieldErrors.terms}</p>
                        )}
                      </motion.div>

                      <motion.div variants={formItemVariants}>
                        <GlowButton
                          type="submit"
                          disabled={submitting}
                          icon={submitting ? Loader2 : ArrowRight}
                          className="w-full"
                        >
                          {submitting ? 'Creating Account...' : 'Create Account'}
                        </GlowButton>
                      </motion.div>
                    </form>

                    {/* Trust Indicators */}
                    <motion.div
                      variants={formItemVariants}
                      className="mt-4 grid grid-cols-3 gap-2 border-t border-white/10 pt-3.5"
                    >
                      {TRUST_ITEMS.map((item) => {
                        const Icon = item.icon;
                        return (
                          <div
                            key={item.label}
                            className="flex flex-col items-center gap-1 text-center"
                          >
                            <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#00D4FF]/25 bg-[#00D4FF]/8 text-[#00D4FF]">
                              <Icon className="h-3.5 w-3.5" />
                            </div>
                            <span className="text-[9px] font-semibold uppercase tracking-wide text-[#94A3B8] leading-tight">
                              {item.label}
                            </span>
                          </div>
                        );
                      })}
                    </motion.div>

                    <motion.p
                      variants={formItemVariants}
                      className="mt-4 text-center text-xs text-[#94A3B8]"
                    >
                      Already have an account?{' '}
                      <Link
                        to="/login"
                        className="font-semibold text-[#C084FC] transition hover:text-[#00D4FF] hover:underline"
                      >
                        Login
                      </Link>
                    </motion.p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
}
