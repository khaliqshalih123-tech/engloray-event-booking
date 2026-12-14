import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, CheckCircle2, Download, FileText, MapPin, Ticket } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { GlowButton } from '../components/buttons/GlowButton';
import { bookingService } from '../services/bookingService';
import { downloadTicketPDF, generateTicketQR } from '../services/ticketService';
import { useAuth } from '../context/AuthContext';
import { useSupabaseRealtime } from '../hooks/useSupabaseRealtime';

export default function BookingSuccessPage() {
  const { bookingId } = useParams();
  const { user } = useAuth();

  const [booking, setBooking] = useState(null);
  const [qrUrl, setQrUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    bookingService
      .getBookingByCode(bookingId)
      .then(async (row) => {
        if (!active) return;
        if (!row) {
          setBooking(null);
          return;
        }
        const normalized = {
          id: row.id,
          booking_code: row.booking_code,
          bookingId: row.booking_code,
          qr_token: row.qr_token,
          event_title: row.events?.title || 'ENGLORAY Event',
          eventTitle: row.events?.title || 'ENGLORAY Event',
          date: row.events?.event_date || '',
          time: row.events?.start_time || '',
          venue: row.events ? `${row.events.venue}, ${row.events.city}` : '',
          quantity: row.ticket_quantity,
          totalAmount: Number(row.total_amount),
          status: row.booking_status,
          ticketStatus: row.ticket_status,
          customerName: user?.name || user?.email || 'Attendee',
        };
        setBooking(normalized);
        const qr = await generateTicketQR(row.qr_token);
        if (active) setQrUrl(qr);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load booking confirmation.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [bookingId, user]);

  useSupabaseRealtime({
    channelName: booking?.id ? `booking-success:${booking.id}` : '',
    subscriptions: booking?.id
      ? [{ table: 'bookings', event: 'UPDATE', filter: `id=eq.${booking.id}` }]
      : [],
    enabled: Boolean(booking?.id),
    debounceMs: 150,
    onChange: (payload) => {
      if (!payload?.new) return;
      setBooking((prev) =>
        prev
          ? {
              ...prev,
              status: payload.new.booking_status ?? prev.status,
              ticketStatus: payload.new.ticket_status ?? prev.ticketStatus,
            }
          : prev
      );
    },
  });

  const handleDownloadQR = () => {
    if (!qrUrl || !booking) return;
    const link = document.createElement('a');
    link.href = qrUrl;
    link.download = `ENGLORAY-QR-${booking.booking_code}.png`;
    link.click();
  };

  if (loading) {
    return (
      <Layout>
        <div className="mx-auto max-w-2xl px-4 pt-32 pb-20">
          <div className="h-80 animate-pulse rounded-3xl border border-subtle bg-surface" />
        </div>
      </Layout>
    );
  }

  if (error || !booking) {
    return (
      <Layout>
        <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
          <h1 className="font-heading text-2xl font-bold text-main">
            Booking Not Found
          </h1>
          <p className="mt-2 text-sm text-secondary">
            {error || 'We could not find a reservation matching this code for your account.'}
          </p>
          <Link to="/my-bookings" className="mt-6">
            <GlowButton>View My Bookings</GlowButton>
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <section className="relative flex min-h-[88vh] items-center justify-center overflow-hidden px-4 pt-28 pb-20">
        {/* Confetti Particles */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {Array.from({ length: 18 }).map((_, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, y: -20, x: `${(i * 19) % 100}%`, rotate: 0 }}
              animate={{ opacity: [0, 1, 0], y: ['0vh', '85vh'], rotate: 360 }}
              transition={{ duration: 2.8 + (i % 4) * 0.6, delay: (i % 5) * 0.18, ease: 'easeOut' }}
              className={`absolute top-12 h-2.5 w-2.5 rounded-sm ${
                i % 2 === 0 ? 'bg-[#3B82F6]' : 'bg-[#00D4FF]'
              }`}
            />
          ))}
        </div>

        <div className="relative z-10 w-full max-w-2xl text-center">
          <motion.div
            initial={{ scale: 0, rotate: -20 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 220, damping: 16 }}
            className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400 shadow-[0_0_32px_rgba(16,185,129,0.4)]"
          >
            <CheckCircle2 className="h-10 w-10" />
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="mt-5 font-heading text-3xl font-bold text-main sm:text-4xl"
          >
            Reservation <span className="text-neon-gradient">Confirmed!</span>
          </motion.h1>
          <p className="mt-2 text-sm text-secondary">
            This is a confirmed reservation (not a paid transaction). Present this QR pass at the venue gate.
          </p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="mt-8 flex flex-col items-center justify-between gap-6 rounded-3xl border border-[#3B82F6]/60 bg-surface p-6 text-left shadow-[0_0_50px_rgba(59,130,246,0.2)] sm:flex-row sm:p-8"
          >
            <div className="space-y-3">
              <div>
                <p className="text-[11px] uppercase tracking-widest text-muted">
                  Booking Code
                </p>
                <p className="font-heading text-2xl font-bold tracking-wider text-[#00D4FF]">
                  {booking.booking_code}
                </p>
              </div>
              <h2 className="font-heading text-xl font-bold text-main">
                {booking.eventTitle}
              </h2>
              <div className="space-y-1 text-xs text-secondary">
                <p className="flex items-center gap-2">
                  <Calendar className="h-3.5 w-3.5 text-[#3B82F6]" />
                  {booking.date} • {booking.time}
                </p>
                <p className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-[#3B82F6]" />
                  {booking.venue}
                </p>
                <p className="flex items-center gap-2">
                  <Ticket className="h-3.5 w-3.5 text-[#3B82F6]" />
                  {booking.quantity} Pass{booking.quantity === 1 ? '' : 'es'} • Free Registration
                </p>
              </div>
              <p className="pt-1 text-xs text-muted">
                Attendee: <span className="text-main">{booking.customerName}</span>
              </p>
            </div>

            <motion.div
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 }}
              className="shrink-0 rounded-2xl border border-[#00D4FF]/40 bg-white p-3 shadow-lg"
            >
              {qrUrl ? (
                <img
                  src={qrUrl}
                  alt={`QR Code for ${booking.booking_code}`}
                  className="h-40 w-40 object-contain"
                />
              ) : (
                <div className="flex h-40 w-40 items-center justify-center text-xs text-slate-600">
                  Generating QR...
                </div>
              )}
            </motion.div>
          </motion.div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <GlowButton onClick={handleDownloadQR} icon={Download} iconPosition="left">
              Download QR
            </GlowButton>
            <GlowButton
              variant="secondary"
              onClick={() => downloadTicketPDF(booking)}
              icon={FileText}
              iconPosition="left"
            >
              Download PDF
            </GlowButton>
            <Link to="/my-bookings">
              <GlowButton variant="secondary">View My Bookings</GlowButton>
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
}
