import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Crown,
  MapPin,
  Minus,
  Plus,
  Search,
  Sparkles,
  Star,
  Ticket,
  Users,
} from 'lucide-react';
import { BookNow3D } from '../animations/BookNow3D';

const FALLBACK_SLIDES = [
  {
    id: 'anniversary-event',
    title: 'Anniversary Event',
    category: 'Anniversary',
    dateLabel: 'DEC 31',
    yearLabel: '2026',
    location: 'Chennai',
    seatsAvailable: 120,
    price: 1499,
    image: '/images/login-couple-event.jpg',
    to: '/events',
  },
  {
    id: 'concert-night',
    title: 'Live Concert Night',
    category: 'Concerts',
    dateLabel: 'DEC 20',
    yearLabel: '2026',
    location: 'Chennai',
    seatsAvailable: 85,
    price: 999,
    image: '/images/event-rock.jpg',
    to: '/events',
  },
  {
    id: 'wedding-event',
    title: 'Royal Wedding Showcase',
    category: 'Weddings',
    dateLabel: 'JAN 18',
    yearLabel: '2027',
    location: 'Madurai',
    seatsAvailable: 200,
    price: 2499,
    image: '/images/event-wedding.jpg',
    to: '/events',
  },
  {
    id: 'college-culturals',
    title: 'College Culturals Fest',
    category: 'College Culturals',
    dateLabel: 'FEB 05',
    yearLabel: '2027',
    location: 'Coimbatore',
    seatsAvailable: 340,
    price: 499,
    image: '/images/event-culturals.jpg',
    to: '/events',
  },
  {
    id: 'diwali-festival',
    title: 'Diwali Fest Event',
    category: 'Festivals',
    dateLabel: 'NOV 08',
    yearLabel: '2026',
    location: 'Madurai',
    seatsAvailable: 180,
    price: 799,
    image: '/images/event-diwali.jpg',
    to: '/events',
  },
];

function formatBadgeDate(ev) {
  if (ev.isoDate) {
    const d = new Date(ev.isoDate);
    if (!Number.isNaN(d.getTime())) {
      return {
        dateLabel: d.toLocaleDateString('en-IN', { month: 'short', day: '2-digit' }).toUpperCase(),
        yearLabel: String(d.getFullYear()),
      };
    }
  }
  return {
    dateLabel: ev.dateLabel || 'SOON',
    yearLabel: ev.yearLabel || '2026',
  };
}

export function LoginEventShowcase({
  events = [],
  selectedBooking = null,
  onSelectBooking,
}) {
  const frameRef = useRef(null);
  const dropdownRef = useRef(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [direction, setDirection] = useState(1);
  const [paused, setPaused] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [prefersReduced, setPrefersReduced] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [eventQuery, setEventQuery] = useState('');
  const [ticketQty, setTicketQty] = useState(1);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReduced(mq.matches);
    const onChange = (e) => setPrefersReduced(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  useEffect(() => {
    if (!dropdownOpen) return undefined;
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setDropdownOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [dropdownOpen]);

  const slides = useMemo(() => {
    const coupleSlide = {
      id: 'anniversary-event',
      slug: 'anniversary-event',
      title: 'Anniversary Event',
      category: 'Anniversary',
      dateLabel: 'DEC 31',
      yearLabel: '2026',
      time: '',
      location: 'Chennai',
      venue: 'Chennai',
      seatsAvailable: 120,
      price: 1499,
      image: '/images/login-couple-event.jpg',
      to: '/events',
      bookTo: '/events',
      isFallback: true,
    };

    if (events.length > 0) {
      const mapped = events.map((ev, idx) => {
        const badge = formatBadgeDate(ev);
        const eventKey = ev.slug || ev.id || ev.dbId;
        const isAnniversary =
          String(ev.title || '').toLowerCase().includes('anniversary') ||
          String(ev.category || '').toLowerCase().includes('anniversary');
        return {
          id: ev.id || ev.dbId || idx,
          slug: eventKey,
          title: ev.title,
          category: ev.category || 'Featured Event',
          dateLabel: badge.dateLabel,
          yearLabel: badge.yearLabel,
          time: ev.time || '',
          location: ev.location || 'Madurai',
          venue: ev.venue || ev.location || 'Madurai',
          seatsAvailable: ev.seatsAvailable ?? 0,
          price: Number(ev.price ?? 0),
          image: isAnniversary
            ? '/images/login-couple-event.jpg'
            : ev.image || '/images/event-newyear.jpg',
          to: `/events/${eventKey}`,
          bookTo: `/booking/${eventKey}`,
          isFallback: false,
          isAnniversary,
        };
      });

      const annIdx = mapped.findIndex((s) => s.isAnniversary);
      if (annIdx >= 0) {
        const [annSlide] = mapped.splice(annIdx, 1);
        return [annSlide, ...mapped.slice(0, 7)];
      }
      return [coupleSlide, ...mapped.slice(0, 7)];
    }
    return FALLBACK_SLIDES.map((s) => ({
      ...s,
      slug: s.id,
      time: '',
      venue: s.location,
      bookTo: '/events',
      isFallback: true,
    }));
  }, [events]);

  useEffect(() => {
    if (paused || dropdownOpen || slides.length <= 1 || prefersReduced) return undefined;
    const id = setInterval(() => {
      setDirection(1);
      setActiveIdx((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(id);
  }, [paused, dropdownOpen, slides.length, prefersReduced]);

  const current = slides[activeIdx % slides.length];

  const maxQty = current.seatsAvailable > 0 ? Math.min(10, current.seatsAvailable) : 1;
  const clampedQty = Math.max(1, Math.min(ticketQty, maxQty));
  const subtotal = Number(current.price || 0) * clampedQty;

  const filteredSlides = useMemo(() => {
    const q = eventQuery.trim().toLowerCase();
    if (!q) return slides;
    return slides.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        s.location.toLowerCase().includes(q)
    );
  }, [slides, eventQuery]);

  const handleSelectSlide = (slide) => {
    const targetIdx = slides.findIndex((s) => s.id === slide.id);
    if (targetIdx >= 0) {
      setDirection(targetIdx > activeIdx ? 1 : -1);
      setActiveIdx(targetIdx);
    }
    setTicketQty((prev) => {
      const cap = slide.seatsAvailable > 0 ? Math.min(10, slide.seatsAvailable) : 1;
      return Math.max(1, Math.min(prev, cap));
    });
  };

  const handleLockBooking = () => {
    if (onSelectBooking) {
      onSelectBooking({
        id: current.id,
        title: current.title,
        category: current.category,
        dateLabel: current.dateLabel,
        yearLabel: current.yearLabel,
        location: current.location,
        price: current.price,
        qty: clampedQty,
        total: subtotal,
        image: current.image,
        redirectTo: current.isFallback
          ? '/events'
          : `${current.bookTo}?qty=${clampedQty}`,
      });
    }
    setDropdownOpen(false);
  };

  const isCurrentLocked = selectedBooking?.id === current.id && selectedBooking?.qty === clampedQty;

  const goPrev = () => {
    setDirection(-1);
    setActiveIdx((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goNext = () => {
    setDirection(1);
    setActiveIdx((prev) => (prev + 1) % slides.length);
  };

  const handleMouseMove = (e) => {
    if (prefersReduced || !frameRef.current) return;
    const rect = frameRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 7, ry: x * 9 });
  };

  const handleMouseLeave = () => {
    setPaused(false);
    setTilt({ rx: 0, ry: 0 });
  };

  return (
    <div
      className="relative mx-auto w-full max-w-[560px] select-none"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={handleMouseLeave}
    >
      {/* Floating 3D Neon Props around the Glass Frame */}
      {!prefersReduced && (
        <>
          <motion.div
            animate={{ y: [0, -10, 0], rotate: [-14, -9, -14] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
            aria-hidden="true"
            className="pointer-events-none absolute -top-5 -left-4 z-20 hidden rounded-2xl border border-[#00D4FF]/60 bg-[#050814]/80 p-2.5 text-[#00D4FF] shadow-[0_0_24px_rgba(0,212,255,0.45)] backdrop-blur-md sm:flex"
          >
            <Ticket className="h-6 w-6" />
          </motion.div>

          <motion.div
            animate={{ y: [0, -8, 0], rotate: [12, 18, 12] }}
            transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
            aria-hidden="true"
            className="pointer-events-none absolute -top-6 right-8 z-20 hidden rounded-2xl border border-[#A855F7]/60 bg-[#050814]/80 p-2.5 text-[#C084FC] shadow-[0_0_26px_rgba(168,85,247,0.5)] backdrop-blur-md sm:flex"
          >
            <Crown className="h-6 w-6" />
          </motion.div>

          <motion.div
            animate={{ y: [0, 9, 0], rotate: [16, 11, 16] }}
            transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut', delay: 0.9 }}
            aria-hidden="true"
            className="pointer-events-none absolute right-[-14px] bottom-28 z-20 hidden rounded-2xl border border-[#A855F7]/60 bg-[#050814]/80 p-2.5 text-[#A855F7] shadow-[0_0_24px_rgba(168,85,247,0.45)] backdrop-blur-md sm:flex"
          >
            <Ticket className="h-6 w-6" />
          </motion.div>
        </>
      )}

      {/* Outer Ambient Spotlight Aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 rounded-[36px] bg-gradient-to-br from-[#00D4FF]/22 via-transparent to-[#A855F7]/28 blur-2xl"
      />

      {/* Interactive 3D Tilting Glowing Glass Frame */}
      <div
        ref={frameRef}
        onMouseMove={handleMouseMove}
        style={{
          perspective: '1200px',
        }}
        className="relative"
      >
        <div
          style={{
            transform: prefersReduced
              ? 'none'
              : `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            transformStyle: 'preserve-3d',
          }}
          className="relative overflow-hidden rounded-[26px] border border-[#00D4FF]/55 bg-[#050814]/85 shadow-[0_0_45px_rgba(0,212,255,0.22),0_0_65px_rgba(168,85,247,0.2)] backdrop-blur-xl transition-transform duration-300 ease-out"
        >
          {/* Neon gradient rim accents */}
          <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[2px] bg-gradient-to-r from-[#00D4FF] via-white/80 to-[#A855F7]" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[2px] bg-gradient-to-r from-[#A855F7] via-[#3B82F6] to-[#00D4FF]" />

          {/* Background Carousel Slides */}
          <div className="relative h-[380px] w-full sm:h-[430px]">
            <AnimatePresence initial={false} custom={direction} mode="wait">
              <motion.div
                key={current.id}
                custom={direction}
                initial={
                  prefersReduced
                    ? { opacity: 0 }
                    : { opacity: 0, x: direction > 0 ? 48 : -48, scale: 1.04 }
                }
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={
                  prefersReduced
                    ? { opacity: 0 }
                    : { opacity: 0, x: direction > 0 ? -48 : 48, scale: 0.98 }
                }
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0"
              >
                <img
                  src={current.image}
                  alt={current.title}
                  decoding="async"
                  className="h-full w-full object-cover object-[50%_28%]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#050814] via-[#050814]/28 to-[#050814]/45" />
              </motion.div>
            </AnimatePresence>

            {/* Top Badges: Explicit Event Mention + Date Pill */}
            <div className="absolute inset-x-4 top-4 z-20 flex items-start justify-between gap-2">
              <div className="flex flex-col items-start gap-1.5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#00D4FF]/45 bg-[#050814]/82 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-[#00D4FF] shadow-[0_0_16px_rgba(0,212,255,0.28)] backdrop-blur-md">
                  <Sparkles className="h-3 w-3 text-[#00D4FF]" />
                  <span>Featured Event</span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#050814]/78 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
                  <Star className="h-3.5 w-3.5 fill-emerald-400 text-emerald-400" />
                  <span>{current.category}</span>
                </span>
              </div>

              <div className="flex flex-col items-center rounded-xl border border-[#A855F7]/50 bg-[#050814]/82 px-3 py-1.5 text-center shadow-[0_0_16px_rgba(168,85,247,0.3)] backdrop-blur-md">
                <Calendar className="h-3.5 w-3.5 text-[#00D4FF]" />
                <span className="mt-0.5 font-heading text-[11px] font-bold leading-none text-white">
                  {current.dateLabel}
                </span>
                <span className="text-[10px] leading-tight text-[#CBD5E1]">
                  {current.yearLabel}
                </span>
              </div>
            </div>

            {/* Interactive 3D Metallic BOOK NOW Centerpiece */}
            <div className="absolute inset-x-0 bottom-[106px] z-20 flex items-center justify-center px-3 sm:bottom-[112px]">
              <BookNow3D compact />
            </div>

            {/* Manual Carousel Arrows */}
            {slides.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous featured event"
                  className="absolute left-3 top-1/2 z-30 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-[#050814]/70 text-white/80 backdrop-blur-md transition-all hover:border-[#00D4FF] hover:text-[#00D4FF] sm:h-8 sm:w-8 cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next featured event"
                  className="absolute right-3 top-1/2 z-30 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-[#050814]/70 text-white/80 backdrop-blur-md transition-all hover:border-[#A855F7] hover:text-[#C084FC] sm:h-8 sm:w-8 cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </>
            )}

            {/* Bottom Holographic Event Info Card */}
            <motion.div
              key={`info-${current.id}`}
              initial={prefersReduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="absolute inset-x-4 bottom-4 z-20 flex items-center justify-between gap-3 rounded-2xl border border-[#00D4FF]/35 bg-[#050814]/84 px-4 py-3 shadow-[0_0_24px_rgba(0,212,255,0.2)] backdrop-blur-xl"
            >
              <div className="min-w-0">
                <p className="truncate font-heading text-sm font-bold text-white sm:text-base">
                  {current.title}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-[#CBD5E1]">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-[#A855F7]" />
                    {current.location}
                  </span>
                  {current.time && (
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3 text-[#00D4FF]" />
                      {current.time}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3 w-3 text-[#00D4FF]" />
                    {current.seatsAvailable} seats left
                  </span>
                  <span className="font-semibold text-[#00D4FF]">
                    ₹{Number(current.price).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setDropdownOpen((open) => !open)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#00D4FF]/60 bg-gradient-to-r from-[#00D4FF]/22 to-[#A855F7]/28 px-4 py-2 text-xs font-bold text-white shadow-[0_0_16px_rgba(0,212,255,0.25)] transition-all hover:scale-105 hover:border-[#00D4FF] hover:from-[#00D4FF]/35 hover:to-[#A855F7]/40 cursor-pointer"
              >
                <span>Book Up</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-200 ${
                    dropdownOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Glowing Carousel Indicators */}
      <div className="mt-3.5 flex items-center justify-center gap-2">
        {slides.map((slide, idx) => {
          const active = idx === activeIdx % slides.length;
          return (
            <button
              key={slide.id}
              type="button"
              aria-label={`View ${slide.title}`}
              onClick={() => {
                setDirection(idx > activeIdx ? 1 : -1);
                setActiveIdx(idx);
              }}
              className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                active
                  ? 'w-7 bg-gradient-to-r from-[#00D4FF] to-[#A855F7] shadow-[0_0_12px_rgba(0,212,255,0.7)]'
                  : 'w-2 bg-white/25 hover:bg-white/55'
              }`}
            />
          );
        })}
      </div>

      {/* Unique In-System "Book Up" Quick-Select Dropdown */}
      <div ref={dropdownRef} className="relative z-40 mt-4">
        <button
          type="button"
          onClick={() => setDropdownOpen((open) => !open)}
          aria-expanded={dropdownOpen}
          className={`flex w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left backdrop-blur-xl transition-all cursor-pointer ${
            dropdownOpen || selectedBooking
              ? 'border-[#00D4FF]/70 bg-[#050814]/90 shadow-[0_0_28px_rgba(0,212,255,0.28)]'
              : 'border-white/15 bg-[#050814]/80 hover:border-[#A855F7]/60'
          }`}
        >
          <div className="flex min-w-0 items-center gap-3">
            <img
              src={current.image}
              alt={current.title}
              decoding="async"
              className="h-10 w-10 shrink-0 rounded-xl border border-white/15 object-cover"
            />
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-[#00D4FF]">
                <Ticket className="h-3 w-3" />
                <span>
                  {selectedBooking
                    ? `Locked • ${selectedBooking.qty} ${selectedBooking.qty === 1 ? 'Pass' : 'Passes'}`
                    : 'Quick Book Dropdown'}
                </span>
              </p>
              <p className="truncate font-heading text-sm font-bold text-white">
                {current.title}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span className="hidden rounded-full border border-[#A855F7]/40 bg-[#A855F7]/15 px-2.5 py-1 text-[11px] font-bold text-[#E9D5FF] sm:inline-flex">
              ₹{Number(subtotal).toLocaleString('en-IN')}
            </span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white">
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-200 ${
                  dropdownOpen ? 'rotate-180 text-[#00D4FF]' : ''
                }`}
              />
            </span>
          </div>
        </button>

        <AnimatePresence>
          {dropdownOpen && (
            <motion.div
              initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-x-0 top-[calc(100%+10px)] overflow-hidden rounded-2xl border border-[#00D4FF]/50 bg-[#050814]/95 p-3.5 shadow-[0_18px_50px_rgba(0,0,0,0.75),0_0_32px_rgba(168,85,247,0.28)] backdrop-blur-2xl"
            >
              {/* Search Filter */}
              <div className="mb-2.5 flex items-center gap-2 rounded-xl border border-white/10 bg-black/55 px-3 py-2 focus-within:border-[#00D4FF]">
                <Search className="h-3.5 w-3.5 text-[#00D4FF]" />
                <input
                  type="text"
                  value={eventQuery}
                  onChange={(e) => setEventQuery(e.target.value)}
                  placeholder="Switch event, city, or category..."
                  className="w-full bg-transparent text-xs text-white placeholder:text-[#64748B] focus:outline-none"
                />
              </div>

              {/* Synced Event List */}
              <div className="max-h-48 space-y-1.5 overflow-y-auto pr-1">
                {filteredSlides.length === 0 ? (
                  <p className="py-4 text-center text-xs text-[#94A3B8]">
                    No matching events found.
                  </p>
                ) : (
                  filteredSlides.map((slide) => {
                    const isSelected = slide.id === current.id;
                    return (
                      <button
                        key={slide.id}
                        type="button"
                        onClick={() => handleSelectSlide(slide)}
                        className={`flex w-full items-center justify-between gap-2.5 rounded-xl border px-2.5 py-2 text-left transition-all cursor-pointer ${
                          isSelected
                            ? 'border-[#00D4FF]/70 bg-gradient-to-r from-[#00D4FF]/15 to-[#A855F7]/15'
                            : 'border-white/5 bg-white/[0.03] hover:border-[#A855F7]/45 hover:bg-white/[0.06]'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <img
                            src={slide.image}
                            alt={slide.title}
                            loading="lazy"
                            decoding="async"
                            className="h-9 w-9 shrink-0 rounded-lg object-cover"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-xs font-bold text-white">
                              {slide.title}
                            </p>
                            <p className="truncate text-[10px] text-[#94A3B8]">
                              {slide.dateLabel} • {slide.location} • {slide.seatsAvailable} seats
                            </p>
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <span className="text-[11px] font-bold text-[#00D4FF]">
                            ₹{Number(slide.price).toLocaleString('en-IN')}
                          </span>
                          {isSelected && (
                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#00D4FF] text-[#050814]">
                              <Check className="h-3 w-3 stroke-[3]" />
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })
                )}
              </div>

              {/* Quantity Stepper + Live Subtotal + Actions */}
              <div className="mt-3 border-t border-white/10 pt-3">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#94A3B8]">
                      Number of Passes
                    </p>
                    <p className="font-heading text-base font-bold text-white">
                      ₹{Number(subtotal).toLocaleString('en-IN')}
                      <span className="ml-1.5 text-[11px] font-normal text-[#94A3B8]">
                        total
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2 rounded-full border border-white/15 bg-black/60 p-1">
                    <button
                      type="button"
                      onClick={() => setTicketQty((q) => Math.max(1, q - 1))}
                      disabled={clampedQty <= 1}
                      aria-label="Decrease passes"
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-[#00D4FF]/25 disabled:opacity-40 cursor-pointer"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-6 text-center text-sm font-bold text-white">
                      {clampedQty}
                    </span>
                    <button
                      type="button"
                      onClick={() => setTicketQty((q) => Math.min(maxQty, q + 1))}
                      disabled={clampedQty >= maxQty}
                      aria-label="Increase passes"
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-[#A855F7]/30 disabled:opacity-40 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleLockBooking}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#00D4FF] to-[#A855F7] px-4 py-2.5 text-xs font-bold text-[#050814] shadow-[0_0_20px_rgba(0,212,255,0.4)] transition hover:brightness-110 cursor-pointer"
                  >
                    <Ticket className="h-3.5 w-3.5" />
                    <span>
                      {isCurrentLocked ? 'Locked for Sign In ✓' : 'Lock & Sign In to Book'}
                    </span>
                  </button>
                  <Link
                    to={current.to}
                    onClick={() => setDropdownOpen(false)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/20 bg-white/5 px-3.5 py-2.5 text-xs font-semibold text-white transition hover:border-[#00D4FF] hover:text-[#00D4FF]"
                  >
                    <span>Details</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
