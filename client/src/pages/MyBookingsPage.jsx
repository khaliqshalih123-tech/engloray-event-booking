import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Calendar,
  LogOut,
  MapPin,
  Settings,
  Ticket,
  User,
  X,
  FileText,
} from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { GlowButton } from '../components/buttons/GlowButton';
import { useAuth } from '../context/AuthContext';
import { bookingService } from '../services/bookingService';
import { downloadTicketPDF, generateTicketQR } from '../services/ticketService';
import { useSupabaseRealtime } from '../hooks/useSupabaseRealtime';

export default function MyBookingsPage() {
  const { user, logout } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('confirmed');
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [qrUrl, setQrUrl] = useState('');
  const [cancellingId, setCancellingId] = useState(null);

  const loadBookings = async () => {
    setLoading(true);
    setError('');
    try {
      const rows = await bookingService.getMyBookings();
      setBookings(rows);
    } catch (err) {
      setError(err.message || 'Unable to load bookings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const refreshBookingsSilent = () => {
    bookingService
      .getMyBookings()
      .then((rows) => {
        setBookings(rows);
        setSelectedTicket((prev) =>
          prev ? rows.find((r) => r.id === prev.id) || null : null
        );
      })
      .catch(() => {});
  };

  useSupabaseRealtime({
    channelName: user?.id ? `my-bookings:${user.id}` : '',
    subscriptions: user?.id
      ? [
          { table: 'bookings', filter: `user_id=eq.${user.id}` },
          { table: 'events' },
        ]
      : [],
    enabled: Boolean(user?.id),
    debounceMs: 250,
    onChange: refreshBookingsSilent,
  });

  useEffect(() => {
    if (!selectedTicket) {
      setQrUrl('');
      return;
    }
    generateTicketQR(selectedTicket.qr_token).then(setQrUrl);
  }, [selectedTicket]);

  const handleCancel = async (booking) => {
    if (!window.confirm(`Cancel reservation ${booking.booking_code} for ${booking.events?.title}?`)) {
      return;
    }
    setCancellingId(booking.id);
    setError('');
    try {
      await bookingService.cancelBooking(booking.id);
      await loadBookings();
    } catch (err) {
      setError(err.message || 'Could not cancel booking.');
    } finally {
      setCancellingId(null);
    }
  };

  const counts = {
    confirmed: bookings.filter((b) => b.booking_status === 'confirmed' && b.ticket_status !== 'used').length,
    used: bookings.filter((b) => b.ticket_status === 'used').length,
    cancelled: bookings.filter((b) => b.booking_status === 'cancelled').length,
  };

  const filtered = bookings.filter((b) => {
    if (activeTab === 'confirmed') return b.booking_status === 'confirmed' && b.ticket_status !== 'used';
    if (activeTab === 'used') return b.ticket_status === 'used';
    return b.booking_status === 'cancelled';
  });

  return (
    <Layout>
      <section className="mx-auto max-w-7xl px-4 pt-28 pb-20 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
          {/* Profile Sidebar */}
          <aside className="card-neon h-fit rounded-2xl p-6 lg:col-span-1">
            <div className="flex flex-col items-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#3B82F6] bg-[#3B82F6]/15 font-heading text-xl font-bold text-[#00D4FF]">
                {(user?.name || 'EN').slice(0, 2).toUpperCase()}
              </div>
              <h2 className="mt-3 font-heading text-lg font-bold text-main">
                {user?.name || 'Member'}
              </h2>
              <p className="text-xs text-muted">{user?.email}</p>
            </div>

            <nav className="mt-6 space-y-1.5 border-t border-subtle pt-5 text-sm">
              <div className="flex items-center gap-2.5 rounded-xl bg-[#3B82F6]/15 px-3.5 py-2.5 font-semibold text-[#00D4FF]">
                <Ticket className="h-4 w-4" />
                <span>My Bookings</span>
              </div>
              <Link
                to="/events"
                className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-secondary transition-colors hover:bg-main hover:text-main"
              >
                <User className="h-4 w-4" />
                <span>Explore Events</span>
              </Link>
              <Link
                to="/contact"
                className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-secondary transition-colors hover:bg-main hover:text-main"
              >
                <Settings className="h-4 w-4" />
                <span>Support &amp; Help</span>
              </Link>
              <button
                type="button"
                onClick={logout}
                className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-red-400 transition-colors hover:bg-red-500/10 cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </button>
            </nav>
          </aside>

          {/* Bookings Main Area */}
          <div className="lg:col-span-3">
            <h1 className="font-heading text-3xl font-bold text-main">
              My <span className="text-neon-gradient">Bookings</span>
            </h1>
            <p className="mt-1 text-sm text-secondary">
              View live reservations, download QR/PDF passes, or cancel eligible bookings.
            </p>

            {error && (
              <div className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs text-red-400">
                {error}
              </div>
            )}

            {/* Tabs */}
            <div className="mt-6 flex flex-wrap gap-2">
              {[
                { id: 'confirmed', label: 'Upcoming' },
                { id: 'used', label: 'Checked In' },
                { id: 'cancelled', label: 'Cancelled' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${
                    activeTab === tab.id
                      ? 'btn-neon-gradient'
                      : 'border border-subtle bg-surface text-secondary hover:border-[#3B82F6] hover:text-main'
                  }`}
                >
                  {tab.label} ({counts[tab.id]})
                </button>
              ))}
            </div>

            {loading ? (
              <div className="mt-6 space-y-4">
                {[0, 1].map((i) => (
                  <div key={i} className="h-28 animate-pulse rounded-2xl border border-subtle bg-surface" />
                ))}
              </div>
            ) : (
              <AnimatePresence mode="wait">
                {filtered.length === 0 ? (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="card-neon mt-6 rounded-2xl p-12 text-center"
                  >
                    <Ticket className="mx-auto h-10 w-10 text-[#3B82F6]/60" />
                    <h3 className="mt-3 font-heading text-lg font-bold text-main">
                      No bookings here yet
                    </h3>
                    <p className="mt-1 text-sm text-secondary">
                      Ready for your next extraordinary live experience?
                    </p>
                    <Link to="/events" className="mt-5 inline-block">
                      <GlowButton>Browse Events</GlowButton>
                    </Link>
                  </motion.div>
                ) : (
                  <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="mt-6 space-y-4"
                  >
                    {filtered.map((booking) => (
                      <div
                        key={booking.id}
                        className="card-neon flex flex-col justify-between gap-4 rounded-2xl p-4 sm:flex-row sm:items-center sm:p-5"
                      >
                        <div className="flex items-center gap-4">
                          <img
                            src={booking.events?.image_url || '/images/hero-stage.jpg'}
                            alt={booking.events?.title}
                            className="h-20 w-24 shrink-0 rounded-xl object-cover"
                          />
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-heading text-lg font-bold text-main">
                                {booking.events?.title || 'ENGLORAY Event'}
                              </h3>
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                                  booking.booking_status === 'cancelled'
                                    ? 'bg-red-500/15 text-red-400'
                                    : booking.ticket_status === 'used'
                                    ? 'bg-purple-500/15 text-purple-300'
                                    : 'bg-emerald-500/15 text-emerald-400'
                                }`}
                              >
                                {booking.booking_status === 'cancelled'
                                  ? 'Cancelled'
                                  : booking.ticket_status === 'used'
                                  ? 'Checked In'
                                  : 'Confirmed'}
                              </span>
                            </div>
                            <p className="mt-1 text-xs font-medium text-[#00D4FF]">
                              ID: {booking.booking_code} • {booking.ticket_quantity} Ticket(s)
                            </p>
                            <div className="mt-1.5 flex flex-wrap gap-3 text-xs text-secondary">
                              <span className="flex items-center gap-1">
                                <Calendar className="h-3.5 w-3.5 text-[#3B82F6]" />
                                {booking.events?.event_date} • {booking.events?.start_time}
                              </span>
                              <span className="flex items-center gap-1">
                                <MapPin className="h-3.5 w-3.5 text-[#3B82F6]" />
                                {booking.events?.city}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 sm:flex-col sm:items-end">
                          <span className="font-heading text-lg font-bold text-main">
                            ₹{Number(booking.total_amount).toLocaleString('en-IN')}
                          </span>
                          <div className="flex gap-2">
                            {booking.booking_status === 'confirmed' && (
                              <GlowButton
                                onClick={() => setSelectedTicket(booking)}
                                className="px-4 py-2 text-xs"
                              >
                                View Ticket
                              </GlowButton>
                            )}
                            {booking.booking_status === 'confirmed' && booking.ticket_status === 'valid' && (
                              <button
                                type="button"
                                disabled={cancellingId === booking.id}
                                onClick={() => handleCancel(booking)}
                                className="rounded-full border border-red-500/40 px-3.5 py-2 text-xs font-medium text-red-400 transition-colors hover:bg-red-500/15 disabled:opacity-40 cursor-pointer"
                              >
                                {cancellingId === booking.id ? 'Cancelling...' : 'Cancel'}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            )}
          </div>
        </div>
      </section>

      {/* QR Ticket Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative w-full max-w-sm rounded-3xl border border-glow bg-surface p-6 text-center shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setSelectedTicket(null)}
              aria-label="Close ticket modal"
              className="absolute right-4 top-4 rounded-lg p-1 text-secondary hover:bg-main hover:text-main cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <span className="text-[11px] font-semibold uppercase tracking-widest text-[#3B82F6]">
              ENGLORAY Digital Pass
            </span>
            <h3 className="mt-1 font-heading text-xl font-bold text-main">
              {selectedTicket.events?.title}
            </h3>
            <p className="mt-1 text-xs font-semibold text-[#00D4FF]">
              {selectedTicket.booking_code}
            </p>

            <div className="mx-auto my-5 w-fit rounded-2xl bg-white p-3">
              {qrUrl ? (
                <img src={qrUrl} alt="Ticket QR" className="h-44 w-44" />
              ) : (
                <div className="flex h-44 w-44 items-center justify-center text-xs text-slate-600">
                  Loading QR...
                </div>
              )}
            </div>

            <p className="text-xs text-secondary">
              {selectedTicket.events?.event_date} • {selectedTicket.events?.start_time}
            </p>
            <p className="mb-4 text-xs text-muted">
              {selectedTicket.events?.venue}, {selectedTicket.events?.city}
            </p>

            <GlowButton
              variant="secondary"
              icon={FileText}
              iconPosition="left"
              onClick={() =>
                downloadTicketPDF({
                  booking_code: selectedTicket.booking_code,
                  qr_token: selectedTicket.qr_token,
                  event_title: selectedTicket.events?.title,
                  event_date: selectedTicket.events?.event_date,
                  time: selectedTicket.events?.start_time,
                  venue: `${selectedTicket.events?.venue}, ${selectedTicket.events?.city}`,
                  attendee_name: user?.name || user?.email,
                  ticket_quantity: selectedTicket.ticket_quantity,
                  total_amount: selectedTicket.total_amount,
                })
              }
              className="w-full py-2.5 text-xs"
            >
              Download PDF Ticket
            </GlowButton>
          </motion.div>
        </div>
      )}
    </Layout>
  );
}
