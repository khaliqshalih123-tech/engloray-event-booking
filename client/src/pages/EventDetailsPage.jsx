import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  Star,
  Ticket,
  UserCheck,
} from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { EventCard } from '../components/events/EventCard';
import { GlowButton } from '../components/buttons/GlowButton';
import { staggerContainer } from '../components/animations/variants';
import { eventService } from '../services/eventService';
import { useSupabaseRealtime } from '../hooks/useSupabaseRealtime';

export default function EventDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [relatedEvents, setRelatedEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setQuantity(1);

    Promise.all([
      eventService.getEventBySlugOrId(id),
      eventService.listEvents(),
    ])
      .then(([found, all]) => {
        if (!active) return;
        setEvent(found);
        setRelatedEvents(
          all.filter((e) => e.id !== found?.id && e.dbId !== found?.dbId).slice(0, 3)
        );
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load event details.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  useSupabaseRealtime({
    channelName: event?.dbId ? `public-event-detail:${event.dbId}` : '',
    subscriptions: event?.dbId ? [{ table: 'events' }] : [],
    enabled: Boolean(event?.dbId),
    debounceMs: 250,
    onChange: () => {
      Promise.all([eventService.getEventBySlugOrId(id), eventService.listEvents()])
        .then(([found, all]) => {
          setEvent(found);
          if (found) {
            setQuantity((q) => Math.max(1, Math.min(q, Math.max(1, Math.min(10, found.seatsAvailable)))));
            setRelatedEvents(
              all.filter((e) => e.id !== found.id && e.dbId !== found.dbId).slice(0, 3)
            );
          }
        })
        .catch(() => {});
    },
  });

  if (loading) {
    return (
      <Layout>
        <div className="mx-auto max-w-7xl px-4 pt-28 pb-20">
          <div className="h-72 animate-pulse rounded-3xl border border-subtle bg-surface" />
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
            <div className="h-64 animate-pulse rounded-2xl border border-subtle bg-surface lg:col-span-2" />
            <div className="h-64 animate-pulse rounded-2xl border border-subtle bg-surface" />
          </div>
        </div>
      </Layout>
    );
  }

  if (error || !event) {
    return (
      <Layout>
        <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 pt-20 text-center">
          <h1 className="font-heading text-3xl font-bold text-main">
            Event Unavailable
          </h1>
          <p className="mt-2 text-sm text-secondary">
            {error || 'This event could not be found or is no longer active.'}
          </p>
          <Link to="/events" className="mt-6">
            <GlowButton icon={ArrowRight}>Browse Events</GlowButton>
          </Link>
        </div>
      </Layout>
    );
  }

  const maxQty = Math.max(0, Math.min(10, event.seatsAvailable));
  const soldOut = event.seatsAvailable <= 0 || event.status !== 'active';
  const total = event.price * quantity;

  const handleBookNow = () => {
    if (soldOut) return;
    navigate(`/booking/${event.slug || event.id}?qty=${quantity}`);
  };

  return (
    <Layout>
      {/* Hero Banner — positioned below fixed navbar with proper top framing */}
      <section className="relative mt-18 h-[42vh] min-h-[320px] max-h-[440px] w-full overflow-hidden bg-[#050814]">
        <img
          src={event.image}
          alt={event.title}
          className="h-full w-full object-cover object-[50%_22%]"
        />
        <div className="absolute inset-0 bg-gradient-to-tr from-[#050814]/85 via-[#6D28D9]/25 to-[#00D4FF]/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-main)] via-[#050814]/35 to-[#000000]/45" />
      </section>

      <section className="relative z-10 mx-auto -mt-14 max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <Link
          to="/events"
          className="mb-5 inline-flex items-center gap-2 rounded-full border border-glow bg-surface px-4 py-1.5 text-xs font-semibold text-main shadow-md transition-colors hover:border-[#00D4FF] hover:text-accent"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Events</span>
        </Link>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">
          {/* Left Main Content */}
          <div className="space-y-8 lg:col-span-2">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-full border border-[#3B82F6]/50 bg-[#3B82F6]/15 px-3 py-1 text-xs font-semibold text-[#00D4FF]">
                  {event.category}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#00D4FF]">
                  <Star className="h-3.5 w-3.5 fill-[#00D4FF] text-[#00D4FF]" />
                  Verified Listing
                </span>
              </div>

              <h1 className="mt-3 font-heading text-3xl font-bold text-main sm:text-5xl">
                {event.title}
              </h1>

              <div className="mt-6 grid grid-cols-1 gap-4 rounded-2xl border border-subtle bg-surface p-5 sm:grid-cols-3">
                <div className="flex items-start gap-3">
                  <Calendar className="mt-0.5 h-5 w-5 text-[#3B82F6]" />
                  <div>
                    <p className="text-xs text-muted">Date &amp; Time</p>
                    <p className="text-sm font-semibold text-main">{event.date}</p>
                    <p className="text-xs text-secondary">{event.time}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 text-[#3B82F6]" />
                  <div>
                    <p className="text-xs text-muted">Venue</p>
                    <p className="text-sm font-semibold text-main">{event.location}</p>
                    <p className="text-xs text-secondary">{event.venue}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Ticket className="mt-0.5 h-5 w-5 text-[#3B82F6]" />
                  <div>
                    <p className="text-xs text-muted">Ticket Price</p>
                    <p className="font-heading text-lg font-bold text-[#00D4FF]">
                      ₹{event.price.toLocaleString('en-IN')} onwards
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* About */}
            <div className="card-neon rounded-2xl p-6">
              <h2 className="font-heading text-xl font-bold text-main">
                About This Event
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-secondary sm:text-base">
                {event.description}
              </p>

              <h3 className="mt-6 font-heading text-base font-bold text-main">
                Event Highlights
              </h3>
              <ul className="mt-3 space-y-2.5">
                {event.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm text-secondary"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#3B82F6]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Organizer */}
            <div className="card-neon flex flex-col justify-between gap-4 rounded-2xl p-6 sm:flex-row sm:items-center">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-glow bg-[#3B82F6]/15 text-[#00D4FF]">
                  <UserCheck className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wider text-muted">
                    Verified Organizer
                  </p>
                  <h3 className="font-heading text-base font-bold text-main">
                    {event.organizer.name}
                  </h3>
                  <p className="text-xs text-secondary">
                    Real-time seat tracking &amp; atomic QR check-in
                  </p>
                </div>
              </div>
              <Link
                to="/contact"
                className="rounded-xl border border-subtle px-4 py-2 text-xs font-semibold text-main transition-colors hover:border-[#3B82F6] hover:text-[#A855F7]"
              >
                Contact Organizer
              </Link>
            </div>
          </div>

          {/* Right Sticky Booking Card */}
          <div className="lg:col-span-1 lg:sticky lg:top-24">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border border-glow bg-surface p-6 shadow-2xl"
            >
              <h2 className="font-heading text-xl font-bold text-main">
                Reserve Your Tickets
              </h2>
              <p className="mt-1 text-xs text-secondary">
                Available Seats:{' '}
                <span className="font-semibold text-[#00D4FF]">
                  {event.seatsAvailable.toLocaleString('en-IN')}
                </span>{' '}
                / {event.totalSeats.toLocaleString('en-IN')}
              </p>

              <div className="mt-6 flex items-center justify-between rounded-xl border border-subtle bg-main p-4">
                <span className="text-sm font-medium text-secondary">
                  Ticket Quantity
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    disabled={soldOut || quantity <= 1}
                    aria-label="Decrease quantity"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-subtle bg-surface text-main hover:border-[#3B82F6] disabled:opacity-40 cursor-pointer"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-6 text-center font-heading text-base font-bold text-main">
                    {soldOut ? 0 : quantity}
                  </span>
                  <button
                    type="button"
                    disabled={soldOut || quantity >= maxQty}
                    aria-label="Increase quantity"
                    onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-subtle bg-surface text-main hover:border-[#3B82F6] disabled:opacity-40 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="mt-5 space-y-2 border-t border-subtle pt-4 text-sm">
                <div className="flex justify-between text-secondary">
                  <span>
                    ₹{event.price.toLocaleString('en-IN')} × {soldOut ? 0 : quantity}
                  </span>
                  <span>₹{(soldOut ? 0 : total).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-secondary">
                  <span>Reservation Type</span>
                  <span className="text-emerald-400">No Payment Required</span>
                </div>
                <div className="flex justify-between border-t border-subtle pt-3 font-heading text-lg font-bold text-main">
                  <span>Estimated Total</span>
                  <span className="text-[#00D4FF]">
                    ₹{(soldOut ? 0 : total).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <GlowButton
                onClick={handleBookNow}
                disabled={soldOut}
                icon={ArrowRight}
                className="mt-6 w-full"
              >
                {soldOut ? 'Sold Out' : 'Book Now'}
              </GlowButton>

              <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-muted">
                <ShieldCheck className="h-4 w-4 text-[#3B82F6]" />
                <span>Server-verified pricing &amp; atomic QR pass</span>
              </p>
            </motion.div>
          </div>
        </div>

        {/* Related Events */}
        {relatedEvents.length > 0 && (
          <div className="mt-20">
            <h2 className="font-heading text-2xl font-bold text-main sm:text-3xl">
              Related <span className="text-neon-gradient">Events</span>
            </h2>
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.15 }}
              className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3"
            >
              {relatedEvents.map((rel) => (
                <EventCard key={rel.dbId || rel.id} event={rel} />
              ))}
            </motion.div>
          </div>
        )}
      </section>
    </Layout>
  );
}
