import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import gsap from 'gsap';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Headphones,
  Play,
  ShieldCheck,
  Sparkles,
  Ticket,
  X,
  Zap,
  Cpu,
  Music,
  Trophy,
  Palette,
  Compass,
  Quote,
} from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { EventCard } from '../components/events/EventCard';
import { GlowButton } from '../components/buttons/GlowButton';
import { AnimatedCounter } from '../components/ui/AnimatedCounter';
import { ServicesMarquee } from '../components/ui/ServicesMarquee';
import { CyberDisco3D } from '../components/animations/CyberDisco3D';
import { useCardScrollShine } from '../hooks/useCardScrollShine';
import { useSupabaseRealtime } from '../hooks/useSupabaseRealtime';
import { fadeUp, staggerContainer, staggerItem, wordReveal } from '../components/animations/variants';
import { TESTIMONIALS } from '../data/mockData';
import { eventService } from '../services/eventService';

const FEATURES = [
  {
    icon: Award,
    title: 'Premium Events',
    desc: 'Curated concerts, summits & luxury experiences.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure Booking',
    desc: 'Encrypted checkout & verified organizers.',
  },
  {
    icon: Zap,
    title: 'Instant Access',
    desc: 'Receive your digital QR pass in seconds.',
  },
  {
    icon: Headphones,
    title: '24/7 Support',
    desc: 'Dedicated concierge assistance anytime.',
  },
];

const CATEGORY_CARDS = [
  { name: 'Concerts', icon: Music, count: '24 Events' },
  { name: 'Tech', icon: Cpu, count: '18 Events' },
  { name: 'Festivals', icon: Sparkles, count: '12 Events' },
  { name: 'Sports', icon: Trophy, count: '15 Events' },
  { name: 'Arts', icon: Palette, count: '9 Events' },
  { name: 'Workshops', icon: Compass, count: '14 Events' },
];

export default function HomePage() {
  useCardScrollShine();
  const heroRef = useRef(null);
  const heroBgRef = useRef(null);
  const [prefersReduced, setPrefersReduced] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setPrefersReduced(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);
  const heroVideoRef = useRef(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroContentY = useTransform(heroScroll, [0, 1], [0, 72]);
  const heroContentOpacity = useTransform(heroScroll, [0, 0.85], [1, 0]);
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });
  const [showHeroVideo, setShowHeroVideo] = useState(false);
  const [showLearnModal, setShowLearnModal] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState('');

  const forceMute = (el) => {
    if (!el) return;
    el.muted = true;
    el.defaultMuted = true;
    el.volume = 0;
  };

  useEffect(() => {
    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!isReduced) {
      // Mount muted looping hero video after first paint across all devices (including mobile)
      const id = requestAnimationFrame(() => setShowHeroVideo(true));
      return () => cancelAnimationFrame(id);
    }
  }, []);

  useEffect(() => {
    if (showHeroVideo) forceMute(heroVideoRef.current);
  }, [showHeroVideo]);

  const [liveEvents, setLiveEvents] = useState([]);
  const [eventsLoading, setEventsLoading] = useState(true);

  const refreshLiveEvents = () => {
    eventService
      .listEvents()
      .then((data) => setLiveEvents(data))
      .catch(() => {});
  };

  useEffect(() => {
    let active = true;
    eventService
      .listEvents()
      .then((data) => {
        if (active) setLiveEvents(data);
      })
      .catch(() => {
        if (active) setLiveEvents([]);
      })
      .finally(() => {
        if (active) setEventsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useSupabaseRealtime({
    channelName: 'public-home-events',
    subscriptions: [{ table: 'events' }, { table: 'categories' }],
    onChange: refreshLiveEvents,
    debounceMs: 300,
  });

  const featuredEvents = liveEvents.slice(0, 3);
  const upcomingEvents = liveEvents.slice(3, 6);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !heroBgRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        heroBgRef.current,
        { scale: 1.08 },
        { scale: 1.0, duration: 1.8, ease: 'power3.out' }
      );
    });
    return () => ctx.revert();
  }, []);

  const handleHeroMouseMove = (e) => {
    if (window.innerWidth < 1024) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 14;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 10;
    setMouseOffset({ x, y });
  };

  const handleNewsletter = (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim() || !newsletterEmail.includes('@')) {
      setNewsletterStatus('Please enter a valid email address.');
      return;
    }
    setNewsletterStatus('Subscribed! You will receive VIP early-access drops.');
    setNewsletterEmail('');
  };

  return (
    <Layout>
      {/* HERO SECTION */}
      <section
        ref={heroRef}
        onMouseMove={handleHeroMouseMove}
        className="on-dark relative flex min-h-[84svh] items-center overflow-hidden pt-24 pb-16 sm:min-h-[92vh] sm:pt-28"
      >
        {/* Instant Poster + Lazy-Mounted Muted Looping Concert Video */}
        <div
          ref={heroBgRef}
          style={{
            transform: `translate3d(${mouseOffset.x * -0.4}px, ${mouseOffset.y * -0.4}px, 0)`,
          }}
          className="pointer-events-none absolute inset-0 transition-transform duration-300 ease-out"
        >
          <img
            src="/images/live-bigger-stage.jpg"
            alt="ENGLORAY live concert stage"
            fetchPriority="high"
            className="h-full w-full object-cover object-center"
          />
          {showHeroVideo && (
            <video
              ref={heroVideoRef}
              src="/videos/hero-concert.mp4"
              poster="/images/live-bigger-stage.jpg"
              autoPlay
              loop
              muted
              playsInline
              preload="metadata"
              onVolumeChange={(e) => forceMute(e.currentTarget)}
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-[#000000]/94 via-[#050814]/72 to-[#050814]/25" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#000000] via-transparent to-[#000000]/55" />
        </div>

        {/* Ambient Glow & Particles (scaled for mobile, disabled on reduced-motion) */}
        <div className="neon-ambient-glow pointer-events-none absolute -top-16 right-0 h-[240px] w-[240px] rounded-full blur-3xl sm:-top-20 sm:h-[420px] sm:w-[420px]" />
        {!prefersReduced && (
          <div className="pointer-events-none absolute inset-0 hidden overflow-hidden sm:block">
            {[
              { top: '22%', left: '58%', delay: 0, size: 6 },
              { top: '38%', left: '72%', delay: 0.8, size: 4 },
              { top: '65%', left: '64%', delay: 1.4, size: 5 },
              { top: '28%', left: '84%', delay: 0.4, size: 3 },
            ].map((p, idx) => (
              <motion.span
                key={idx}
                style={{ top: p.top, left: p.left, width: p.size, height: p.size }}
                animate={{ y: [0, -18, 0], opacity: [0.3, 0.9, 0.3] }}
                transition={{ duration: 4 + idx, repeat: Infinity, delay: p.delay }}
                className="absolute rounded-full bg-[#00D4FF] shadow-[0_0_12px_#3B82F6]"
              />
            ))}
          </div>
        )}

        {/* Hero Content */}
        <motion.div
          style={{ y: heroContentY, opacity: heroContentOpacity }}
          className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8"
        >
          <div className="max-w-2xl">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#3B82F6]/45 bg-[#0A0F1F]/80 px-4 py-1.5 text-xs font-semibold tracking-[0.2em] text-[#00D4FF] uppercase backdrop-blur-md"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#3B82F6]" />
              <span>EVENT BOOKING PLATFORM</span>
            </motion.div>

            <h1 className="font-heading text-[2.35rem] font-bold leading-[1.08] tracking-tight text-white sm:text-6xl lg:text-[4.25rem]">
              <motion.span
                custom={0}
                variants={wordReveal}
                initial="hidden"
                animate="visible"
                className="block"
              >
                Experience
              </motion.span>
              <span className="block">
                <motion.span
                  custom={1}
                  variants={wordReveal}
                  initial="hidden"
                  animate="visible"
                  className="inline-block mr-3"
                >
                  The
                </motion.span>
                <motion.span
                  custom={2}
                  variants={wordReveal}
                  initial="hidden"
                  animate="visible"
                  className="inline-block text-neon-gradient"
                >
                  Extraordinary.
                </motion.span>
              </span>
            </h1>

            <motion.p
              variants={fadeUp}
              custom={0.28}
              initial="hidden"
              animate="visible"
              className="mt-5 max-w-xl text-base leading-relaxed text-[#CBD5E1] sm:text-lg"
            >
              Book events, discover new passions, and be part of something
              amazing. Instant QR tickets, curated live experiences, and
              seamless entry.
            </motion.p>

            <motion.div
              variants={fadeUp}
              custom={0.4}
              initial="hidden"
              animate="visible"
              className="mt-7 flex flex-col items-stretch gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4"
            >
              <Link to="/events" className="w-full sm:w-auto">
                <GlowButton icon={ArrowRight} className="w-full sm:w-auto">Browse Events</GlowButton>
              </Link>
              <button
                type="button"
                onClick={() => setShowLearnModal(true)}
                className="group inline-flex w-full items-center justify-center gap-2.5 rounded-full border border-white/20 bg-white/5 px-5 py-3 text-sm font-semibold text-white backdrop-blur-md transition-all hover:border-[#3B82F6] hover:bg-[#3B82F6]/15 sm:w-auto cursor-pointer"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#3B82F6] text-[#000000] transition-transform group-hover:scale-110">
                  <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
                </span>
                <span>Learn More</span>
              </button>
            </motion.div>
          </div>
        </motion.div>
      </section>

      {/* 4 FEATURE CARDS */}
      <section className="relative z-20 mx-auto -mt-6 max-w-7xl px-4 sm:-mt-10 sm:px-6 lg:px-8">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4"
        >
          {FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <motion.div
                key={feat.title}
                variants={staggerItem}
                className="card-neon flex items-center gap-3.5 rounded-2xl p-4 sm:gap-4 sm:p-5"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-glow bg-[#3B82F6]/12 text-[#A855F7]">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-heading text-sm font-bold text-main">
                    {feat.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-secondary">{feat.desc}</p>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </section>

      {/* FEATURED EVENTS */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#3B82F6]">
              Handpicked For You
            </span>
            <h2 className="mt-2 font-heading text-3xl font-bold text-main sm:text-4xl">
              Featured <span className="text-neon-gradient">Events</span>
            </h2>
          </div>
          <Link
            to="/events"
            className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#A855F7] hover:text-[#00D4FF]"
          >
            <span>View All Events</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {eventsLoading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-80 animate-pulse rounded-2xl border border-subtle bg-surface" />
            ))}
          </div>
        ) : (
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
          >
            {featuredEvents.map((event) => (
              <EventCard key={event.dbId || event.id} event={event} />
            ))}
          </motion.div>
        )}
      </section>

      {/* POPULAR CATEGORIES */}
      <section className="border-y border-subtle bg-secondary py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-center">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#3B82F6]">
              Explore By Interest
            </span>
            <h2 className="mt-2 font-heading text-3xl font-bold text-main">
              Popular Categories
            </h2>
          </div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6"
          >
            {CATEGORY_CARDS.map((cat) => {
              const Icon = cat.icon;
              return (
                <motion.div key={cat.name} variants={staggerItem}>
                  <Link
                    to={`/events?category=${encodeURIComponent(cat.name)}`}
                    className="group card-neon flex flex-col items-center rounded-2xl p-5 text-center"
                  >
                    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#3B82F6]/12 text-[#A855F7] transition-all group-hover:scale-110 group-hover:bg-[#3B82F6] group-hover:text-[#000000]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-heading text-sm font-bold text-main">
                      {cat.name}
                    </h3>
                    <span className="mt-1 text-xs text-muted">{cat.count}</span>
                  </Link>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* UPCOMING EVENTS */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#3B82F6]">
              Coming Soon
            </span>
            <h2 className="mt-2 font-heading text-3xl font-bold text-main sm:text-4xl">
              Upcoming <span className="text-neon-gradient">Experiences</span>
            </h2>
          </div>
          <Link
            to="/events"
            className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#A855F7]"
          >
            <span>Explore Calendar</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {eventsLoading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-80 animate-pulse rounded-2xl border border-subtle bg-surface" />
            ))}
          </div>
        ) : (
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
          >
            {upcomingEvents.map((event) => (
              <EventCard key={event.dbId || event.id} event={event} />
            ))}
          </motion.div>
        )}
      </section>

      {/* WHY CHOOSE ENGLORAY + INTERACTIVE 3D ARENA TURNTABLE */}
      <section className="relative overflow-hidden border-y border-subtle bg-secondary py-20">
        <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            className="max-w-xl"
          >
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#3B82F6]">
              Why Choose ENGLORAY
            </span>
            <h2 className="mt-2 font-heading text-3xl font-bold text-main sm:text-4xl">
              Engineered for{' '}
              <span className="text-neon-gradient">Seamless Live Moments</span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-secondary sm:text-base">
              Built with speed, cryptographic QR verification, and zero-friction
              checkout so you spend less time in queues and more time immersed
              in the event.
            </p>

            <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
              <div className="card-neon rounded-2xl p-4">
                <div className="font-heading text-2xl font-bold text-[#00D4FF]">
                  <AnimatedCounter value={48} suffix="+" />
                </div>
                <p className="mt-1 text-xs text-secondary">Live Events Hosted</p>
              </div>
              <div className="card-neon rounded-2xl p-4">
                <div className="font-heading text-2xl font-bold text-[#00D4FF]">
                  <AnimatedCounter value={12.5} decimals={1} suffix="K" />
                </div>
                <p className="mt-1 text-xs text-secondary">Tickets Booked</p>
              </div>
              <div className="card-neon col-span-2 rounded-2xl p-4 sm:col-span-1">
                <div className="font-heading text-2xl font-bold text-[#00D4FF]">
                  <AnimatedCounter value={99.9} decimals={1} suffix="%" />
                </div>
                <p className="mt-1 text-xs text-secondary">Gate Uptime</p>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/about">
                <GlowButton variant="secondary" icon={ArrowRight}>
                  Our Story
                </GlowButton>
              </Link>
            </div>
          </motion.div>

          {/* Interactive 3D Cyberpunk Disco Ball & Audio Equalizer */}
          <CyberDisco3D />
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="mb-12 text-center">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#3B82F6]">
            Community Voices
          </span>
          <h2 className="mt-2 font-heading text-3xl font-bold text-main">
            Loved by Attendees &amp; Organizers
          </h2>
        </div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="grid grid-cols-1 gap-6 md:grid-cols-3"
        >
          {TESTIMONIALS.map((t) => (
            <motion.div
              key={t.id}
              variants={staggerItem}
              className="card-neon flex flex-col justify-between rounded-2xl p-6"
            >
              <div>
                <Quote className="h-7 w-7 text-[#3B82F6]/60" />
                <p className="mt-4 text-sm leading-relaxed text-secondary">
                  &ldquo;{t.quote}&rdquo;
                </p>
              </div>
              <div className="mt-6 border-t border-subtle pt-4">
                <p className="font-heading text-sm font-bold text-main">{t.name}</p>
                <p className="text-xs text-muted">{t.role}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* NEWSLETTER */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-glow bg-surface p-8 sm:p-12">
          <div className="neon-ambient-glow pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full blur-3xl" />
          <div className="relative z-10 flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#00D4FF]">
                <Ticket className="h-4 w-4 text-[#3B82F6]" />
                <span>VIP Early Access</span>
              </div>
              <h2 className="mt-2 font-heading text-2xl font-bold text-main sm:text-3xl">
                Never Miss an Extraordinary Drop
              </h2>
              <p className="mt-2 text-sm text-secondary">
                Subscribe for presale codes, lineup reveals, and curated city
                event guides.
              </p>
            </div>

            <form
              onSubmit={handleNewsletter}
              className="flex w-full max-w-md flex-col gap-3 sm:flex-row"
            >
              <input
                id="newsletter-email"
                name="newsletterEmail"
                type="email"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email address"
                className="flex-1 rounded-xl border border-subtle bg-main px-4 py-3 text-sm text-main placeholder:text-muted focus:border-[#3B82F6] focus:outline-none"
              />
              <GlowButton type="submit">Subscribe</GlowButton>
            </form>
          </div>
          {newsletterStatus && (
            <p className="relative z-10 mt-4 flex items-center gap-2 text-xs font-medium text-[#00D4FF]">
              <CheckCircle2 className="h-4 w-4 text-[#3B82F6]" />
              {newsletterStatus}
            </p>
          )}
        </div>
      </section>

      {/* SERVICES MARQUEE (placed below VIP Early Access) */}
      <ServicesMarquee className="mb-10 sm:mb-12" />

      {/* LEARN MORE MODAL */}
      {showLearnModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative w-full max-w-lg rounded-2xl border border-glow bg-surface p-6 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setShowLearnModal(false)}
              aria-label="Close modal"
              className="absolute right-4 top-4 rounded-lg p-1.5 text-secondary hover:bg-main hover:text-main cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
            <span className="text-xs font-semibold uppercase tracking-widest text-[#3B82F6]">
              How ENGLORAY Works
            </span>
            <h3 className="mt-2 font-heading text-2xl font-bold text-main">
              From Discovery to Gate Entry in 30 Seconds
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-secondary">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#3B82F6]" />
                <span>Browse curated concerts, tech expos, sports, and cultural fests.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#3B82F6]" />
                <span>Select seats and confirm booking with transparent ₹ pricing.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#3B82F6]" />
                <span>Download your unique QR pass and scan effortlessly at the venue.</span>
              </li>
            </ul>
            <div className="mt-6 flex justify-end gap-3">
              <GlowButton variant="secondary" onClick={() => setShowLearnModal(false)}>
                Close
              </GlowButton>
              <Link to="/events" onClick={() => setShowLearnModal(false)}>
                <GlowButton icon={ArrowRight}>Explore Events</GlowButton>
              </Link>
            </div>
          </motion.div>
        </div>
      )}
    </Layout>
  );
}
