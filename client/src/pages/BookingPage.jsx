import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Loader2,
  Mail,
  MapPin,
  Minus,
  Phone,
  Plus,
  ShieldCheck,
  User,
} from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { GlowButton } from '../components/buttons/GlowButton';
import { eventService } from '../services/eventService';
import { bookingService } from '../services/bookingService';
import { useAuth } from '../context/AuthContext';
import { useSupabaseRealtime } from '../hooks/useSupabaseRealtime';

export default function BookingPage() {
  const { eventId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const initialQty = Math.max(1, Math.min(10, Number(searchParams.get('qty')) || 1));
  const [quantity, setQuantity] = useState(initialQty);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    eventService
      .getEventBySlugOrId(eventId)
      .then((found) => {
        if (!active) return;
        setEvent(found);
        if (found) {
          setQuantity((q) => Math.max(1, Math.min(q, Math.min(10, found.seatsAvailable || 1))));
        }
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load event.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [eventId]);

  useSupabaseRealtime({
    channelName: event?.dbId ? `booking-event-seats:${event.dbId}` : '',
    subscriptions: event?.dbId
      ? [{ table: 'events', event: '*', filter: `id=eq.${event.dbId}` }]
      : [],
    enabled: Boolean(event?.dbId),
    debounceMs: 200,
    onChange: (payload) => {
      if (payload?.eventType === 'DELETE') {
        setEvent(null);
        setError('This event is no longer available.');
        return;
      }
      eventService
        .getEventBySlugOrId(eventId)
        .then((found) => {
          if (!found) {
            setEvent(null);
            setError('This event is no longer available.');
            return;
          }
          setEvent(found);
          setQuantity((q) =>
            found.seatsAvailable > 0
              ? Math.max(1, Math.min(q, Math.min(10, found.seatsAvailable)))
              : 1
          );
        })
        .catch(() => {});
    },
  });

  const handleConfirm = async (e) => {
    e.preventDefault();
    if (!event || submitting) return;
    setError('');

    if (event.seatsAvailable < quantity) {
      setError(`Only ${event.seatsAvailable} seat(s) available.`);
      return;
    }

    setSubmitting(true);
    try {
      // Strictly uses atomic PostgreSQL RPC (server-side pricing & seat lock!)
      const booking = await bookingService.createBooking({
        eventId: event.dbId,
        ticketQuantity: quantity,
      });
      navigate(`/booking/success/${booking.booking_code}`, { replace: true });
    } catch (err) {
      setError(err.message || 'Could not complete reservation.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="mx-auto max-w-5xl px-4 pt-28 pb-20">
          <div className="h-80 animate-pulse rounded-2xl border border-subtle bg-surface" />
        </div>
      </Layout>
    );
  }

  if (!event) {
    return (
      <Layout>
        <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
          <h1 className="font-heading text-2xl font-bold text-main">Event Unavailable</h1>
          <p className="mt-2 text-sm text-secondary">{error || 'Event could not be found.'}</p>
          <Link to="/events" className="mt-6">
            <GlowButton>Explore Events</GlowButton>
          </Link>
        </div>
      </Layout>
    );
  }

  const maxQty = Math.max(1, Math.min(10, event.seatsAvailable));
  const soldOut = event.seatsAvailable <= 0 || event.status !== 'active';
  const totalAmount = event.price * quantity;

  return (
    <Layout>
      <section className="mx-auto max-w-5xl px-4 pt-28 pb-20 sm:px-6 lg:px-8">
        <Link
          to={`/events/${event.slug || event.id}`}
          className="mb-6 inline-flex items-center gap-2 text-xs font-medium text-secondary hover:text-[#A855F7]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Event Details</span>
        </Link>

        <h1 className="font-heading text-3xl font-bold text-main sm:text-4xl">
          Confirm Your <span className="text-neon-gradient">Reservation</span>
        </h1>
        <p className="mt-1 text-sm text-secondary">
          No online payment is charged — final pricing and seat allocation are verified securely on the server.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-2">
          {/* Left: Booking Summary */}
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            className="card-neon h-fit rounded-2xl p-6"
          >
            <h2 className="font-heading text-xl font-bold text-main">
              Reservation Summary
            </h2>

            <div className="mt-5 flex items-center gap-4 rounded-xl border border-subtle bg-main p-3.5">
              <img
                src={event.image}
                alt={event.title}
                className="h-20 w-24 shrink-0 rounded-lg object-cover"
              />
              <div className="min-w-0">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#00D4FF]">
                  {event.category}
                </span>
                <h3 className="truncate font-heading text-base font-bold text-main">
                  {event.title}
                </h3>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-secondary">
                  <Calendar className="h-3 w-3 text-[#3B82F6]" />
                  {event.date} • {event.time}
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-secondary">
                  <MapPin className="h-3 w-3 text-[#3B82F6]" />
                  {event.location}
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-4 text-sm">
              <div className="flex items-center justify-between text-secondary">
                <span>Available Seats</span>
                <span className="font-semibold text-[#00D4FF]">
                  {event.seatsAvailable.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex items-center justify-between text-secondary">
                <span>Ticket Price</span>
                <span className="font-semibold text-main">
                  ₹{event.price.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex items-center justify-between text-secondary">
                <span>Quantity</span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    disabled={soldOut || quantity <= 1}
                    aria-label="Decrease quantity"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="flex h-7 w-7 items-center justify-center rounded-lg border border-subtle bg-main text-main hover:border-[#3B82F6] disabled:opacity-40 cursor-pointer"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-6 text-center font-heading font-bold text-main">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    disabled={soldOut || quantity >= maxQty}
                    aria-label="Increase quantity"
                    onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                    className="flex h-7 w-7 items-center justify-center rounded-lg border border-subtle bg-main text-main hover:border-[#3B82F6] disabled:opacity-40 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-subtle pt-4 font-heading text-xl font-bold text-main">
                <span>Estimated Total</span>
                <span className="text-[#00D4FF]">
                  ₹{totalAmount.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </motion.div>

          {/* Right: Authenticated Attendee Info & Confirm */}
          <motion.form
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            onSubmit={handleConfirm}
            className="rounded-2xl border border-glow bg-surface p-6 shadow-xl"
          >
            <h2 className="font-heading text-xl font-bold text-main">
              Attendee Account
            </h2>
            <p className="mt-1 text-xs text-secondary">
              Your digital QR pass will be linked securely to this account.
            </p>

            {error && (
              <div className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-xs text-red-400">
                {error}
              </div>
            )}

            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-secondary">Full Name</label>
                <div className="flex items-center gap-2.5 rounded-xl border border-subtle bg-main px-3.5 py-3 text-sm text-main">
                  <User className="h-4 w-4 text-[#3B82F6]" />
                  <span>{user?.name || 'Authenticated User'}</span>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-secondary">Email Address</label>
                <div className="flex items-center gap-2.5 rounded-xl border border-subtle bg-main px-3.5 py-3 text-sm text-main">
                  <Mail className="h-4 w-4 text-[#3B82F6]" />
                  <span>{user?.email}</span>
                </div>
              </div>

              {user?.phone && (
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-secondary">Phone Number</label>
                  <div className="flex items-center gap-2.5 rounded-xl border border-subtle bg-main px-3.5 py-3 text-sm text-main">
                    <Phone className="h-4 w-4 text-[#3B82F6]" />
                    <span>{user.phone}</span>
                  </div>
                </div>
              )}
            </div>

            <GlowButton
              type="submit"
              disabled={soldOut || submitting}
              icon={submitting ? Loader2 : ArrowRight}
              className="mt-7 w-full"
            >
              {soldOut
                ? 'Sold Out'
                : submitting
                ? 'Reserving Seats...'
                : 'Confirm Reservation'}
            </GlowButton>

            <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-muted">
              <ShieldCheck className="h-4 w-4 text-[#3B82F6]" />
              <span>Atomic PostgreSQL Reservation • Instant QR Pass</span>
            </p>
          </motion.form>
        </div>
      </section>
    </Layout>
  );
}
