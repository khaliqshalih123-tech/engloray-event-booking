import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Activity,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  Download,
  IndianRupee,
  LayoutDashboard,
  Loader2,
  Mail,
  MailCheck,
  Pencil,
  Plus,
  QrCode,
  RefreshCw,
  Reply,
  Search,
  Sparkles,
  Ticket,
  Trash2,
  TrendingUp,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { GlowButton } from '../components/buttons/GlowButton';
import { adminService } from '../services/adminService';
import { eventService } from '../services/eventService';
import { contactService } from '../services/contactService';
import { useSupabaseRealtime } from '../hooks/useSupabaseRealtime';

const formatCurrency = (val) => `₹${Number(val ?? 0).toLocaleString('en-IN')}`;

const isSameLocalDay = (isoDate, refDate) => {
  if (!isoDate) return false;
  const d = new Date(isoDate);
  return (
    d.getFullYear() === refDate.getFullYear() &&
    d.getMonth() === refDate.getMonth() &&
    d.getDate() === refDate.getDate()
  );
};

const formatRelativeTime = (isoDate) => {
  if (!isoDate) return '—';
  const d = new Date(isoDate);
  const diffMin = Math.floor((Date.now() - d.getTime()) / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};

const STATUS_BADGE = {
  active: 'border-emerald-500/35 bg-emerald-500/12 text-emerald-300',
  draft: 'border-amber-500/35 bg-amber-500/12 text-amber-300',
  cancelled: 'border-red-500/35 bg-red-500/12 text-red-300',
  completed: 'border-sky-500/35 bg-sky-500/12 text-sky-300',
  confirmed: 'border-emerald-500/35 bg-emerald-500/12 text-emerald-300',
  valid: 'border-[#00D4FF]/35 bg-[#00D4FF]/12 text-[#00D4FF]',
  used: 'border-[#A855F7]/35 bg-[#A855F7]/15 text-[#c084fc]',
};

export default function AdminDashboardPage() {
  const [activeNav, setActiveNav] = useState('dashboard');
  const [stats, setStats] = useState(null);
  const [eventsList, setEventsList] = useState([]);
  const [categories, setCategories] = useState([]);
  const [bookingsList, setBookingsList] = useState([]);
  const [logs, setLogs] = useState([]);
  const [messages, setMessages] = useState([]);
  const [messageError, setMessageError] = useState('');
  const [updatingMsgId, setUpdatingMsgId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  // Search & filter controls
  const [eventSearch, setEventSearch] = useState('');
  const [eventStatusFilter, setEventStatusFilter] = useState('all');
  const [bookingSearch, setBookingSearch] = useState('');
  const [bookingStatusFilter, setBookingStatusFilter] = useState('all');

  // Create / Edit modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [saving, setSaving] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [newEvent, setNewEvent] = useState({
    title: '',
    category_id: '',
    city: 'Chennai',
    venue: '',
    event_date: '',
    start_time: '19:00',
    ticket_price: '999',
    total_seats: '500',
    description: '',
  });

  const loadAll = async ({ silent = false } = {}) => {
    if (silent) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError('');
    try {
      const [statsRes, evRes, catRes, bookRes, logRes, msgRes] = await Promise.all([
        adminService.getDashboardStats(),
        eventService.listEvents({ includeAllStatuses: true }),
        eventService.listCategories(),
        adminService.getAllBookings(),
        adminService.getActivityLogs(),
        contactService.getMessages().catch((msgErr) => {
          setMessageError(
            msgErr?.message?.includes('contact_messages')
              ? 'Run migration 20261214000005_contact_messages.sql in Supabase SQL Editor to enable Contact Messages.'
              : ''
          );
          return [];
        }),
      ]);
      setStats(statsRes);
      setEventsList(evRes);
      setCategories(catRes);
      setBookingsList(bookRes);
      setLogs(logRes);
      setMessages(msgRes);
      setLastUpdated(new Date());
      if (catRes.length > 0 && !newEvent.category_id) {
        setNewEvent((prev) => ({ ...prev, category_id: catRes[0].id }));
      }
    } catch (err) {
      setError(err.message || 'Unable to load admin dashboard data.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const { status: realtimeStatus } = useSupabaseRealtime({
    channelName: 'admin-command-center-realtime',
    subscriptions: [
      { table: 'events' },
      { table: 'categories' },
      { table: 'bookings' },
      { table: 'admin_activity_logs' },
      { table: 'contact_messages' },
    ],
    debounceMs: 300,
    onChange: () => {
      loadAll({ silent: true });
    },
  });

  // Derived real-time analytics from live Supabase records
  const analytics = useMemo(() => {
    const today = new Date();
    const todayBookings = bookingsList.filter((b) => isSameLocalDay(b.created_at, today));
    const todayConfirmed = todayBookings.filter((b) => b.booking_status === 'confirmed');
    const todayTickets = todayConfirmed.reduce((sum, b) => sum + Number(b.ticket_quantity || 0), 0);
    const todayRevenue = todayConfirmed.reduce((sum, b) => sum + Number(b.total_amount || 0), 0);
    const checkedInToday = bookingsList.filter(
      (b) => b.ticket_status === 'used' && isSameLocalDay(b.checked_in_at || b.updated_at, today)
    ).length;

    const totalSeatsAll = eventsList.reduce((s, ev) => s + Number(ev.totalSeats || 0), 0);
    const totalAvailableAll = eventsList.reduce((s, ev) => s + Number(ev.seatsAvailable || 0), 0);
    const totalBookedSeats = Math.max(0, totalSeatsAll - totalAvailableAll);
    const occupancyPct = totalSeatsAll > 0 ? Math.round((totalBookedSeats / totalSeatsAll) * 100) : 0;
    const activeEventsCount = eventsList.filter((ev) => ev.status === 'active').length;
    const cancelledBookingsCount = bookingsList.filter((b) => b.booking_status === 'cancelled').length;

    // 7-day trend grouped from bookingsList
    const days = [];
    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date(today);
      d.setHours(0, 0, 0, 0);
      d.setDate(today.getDate() - i);
      const dayMatches = bookingsList.filter(
        (b) => b.booking_status === 'confirmed' && isSameLocalDay(b.created_at, d)
      );
      days.push({
        key: d.toISOString().slice(0, 10),
        label: i === 0 ? 'Today' : d.toLocaleDateString('en-IN', { weekday: 'short' }),
        bookings: dayMatches.length,
        tickets: dayMatches.reduce((s, b) => s + Number(b.ticket_quantity || 0), 0),
        revenue: dayMatches.reduce((s, b) => s + Number(b.total_amount || 0), 0),
      });
    }
    const maxDayTickets = Math.max(1, ...days.map((d) => d.tickets));

    // Top events by occupancy / seats sold
    const topEvents = [...eventsList]
      .map((ev) => {
        const booked = Math.max(0, Number(ev.totalSeats || 0) - Number(ev.seatsAvailable || 0));
        const pct = ev.totalSeats > 0 ? Math.round((booked / ev.totalSeats) * 100) : 0;
        return { ...ev, booked, pct };
      })
      .sort((a, b) => b.pct - a.pct || b.booked - a.booked)
      .slice(0, 5);

    return {
      todayBookingsCount: todayBookings.length,
      todayTickets,
      todayRevenue,
      checkedInToday,
      totalBookedSeats,
      totalSeatsAll,
      occupancyPct,
      activeEventsCount,
      cancelledBookingsCount,
      days,
      maxDayTickets,
      topEvents,
    };
  }, [bookingsList, eventsList]);

  const filteredEvents = useMemo(() => {
    const q = eventSearch.trim().toLowerCase();
    return eventsList.filter((ev) => {
      const matchesStatus = eventStatusFilter === 'all' || ev.status === eventStatusFilter;
      const matchesQuery =
        !q ||
        ev.title?.toLowerCase().includes(q) ||
        ev.category?.toLowerCase().includes(q) ||
        ev.location?.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [eventsList, eventSearch, eventStatusFilter]);

  const filteredBookings = useMemo(() => {
    const q = bookingSearch.trim().toLowerCase();
    return bookingsList.filter((b) => {
      const matchesStatus =
        bookingStatusFilter === 'all' ||
        (bookingStatusFilter === 'used'
          ? b.ticket_status === 'used'
          : b.booking_status === bookingStatusFilter);
      const matchesQuery =
        !q ||
        b.booking_code?.toLowerCase().includes(q) ||
        b.events?.title?.toLowerCase().includes(q) ||
        b.profiles?.full_name?.toLowerCase().includes(q) ||
        b.profiles?.email?.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [bookingsList, bookingSearch, bookingStatusFilter]);

  const handleExportCSV = () => {
    if (bookingsList.length === 0) {
      setError('No bookings available to export.');
      return;
    }
    const headers = [
      'Booking Code',
      'Event',
      'Attendee Name',
      'Attendee Email',
      'Tickets',
      'Total (INR)',
      'Booking Status',
      'Ticket Status',
      'Created At',
    ];
    const escapeCell = (val) => `"${String(val ?? '').replaceAll('"', '""')}"`;
    const rows = bookingsList.map((b) =>
      [
        b.booking_code,
        b.events?.title || '',
        b.profiles?.full_name || '',
        b.profiles?.email || '',
        b.ticket_quantity,
        b.total_amount,
        b.booking_status,
        b.ticket_status,
        b.created_at ? new Date(b.created_at).toLocaleString('en-IN') : '',
      ]
        .map(escapeCell)
        .join(',')
    );
    const csv = [headers.map(escapeCell).join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `engloray-bookings-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg(`Exported ${bookingsList.length} booking(s) to CSV.`);
  };

  const openAddModal = () => {
    setError('');
    setStatusMsg('');
    setEditingEvent(null);
    setImageFile(null);
    setNewEvent({
      title: '',
      category_id: categories[0]?.id || '',
      city: 'Chennai',
      venue: '',
      event_date: '',
      start_time: '19:00',
      ticket_price: '999',
      total_seats: '500',
      description: '',
    });
    setShowAddModal(true);
  };

  const handleEditOpen = (ev) => {
    setError('');
    setStatusMsg('');
    setImageFile(null);
    setEditingEvent(ev);
    setNewEvent({
      title: ev.title || '',
      category_id: ev.categoryId || categories[0]?.id || '',
      city: ev.location || 'Chennai',
      venue: ev.rawVenue || ev.venue || '',
      event_date: ev.isoDate || '',
      start_time: ev.rawStartTime ? String(ev.rawStartTime).slice(0, 5) : '19:00',
      ticket_price: String(ev.price ?? 0),
      total_seats: String(ev.totalSeats ?? 100),
      description: ev.description || '',
      status: ev.status || 'active',
    });
    setShowAddModal(true);
  };

  const handleSaveEvent = async (e) => {
    e.preventDefault();
    setError('');
    setStatusMsg('');
    if (!newEvent.title.trim() || !newEvent.venue.trim() || !newEvent.event_date) {
      setError('Title, venue, and event date are required.');
      return;
    }

    setSaving(true);
    try {
      let imageUrl = editingEvent?.image || '/images/hero-stage.jpg';
      if (imageFile) {
        imageUrl = await adminService.uploadEventImage(imageFile);
      }

      const seats = Math.max(1, Number(newEvent.total_seats) || 100);

      if (editingEvent) {
        const bookedCount = Math.max(0, editingEvent.totalSeats - editingEvent.seatsAvailable);
        if (seats < bookedCount) {
          setError(`Total seats cannot be less than already booked seats (${bookedCount}).`);
          setSaving(false);
          return;
        }
        await adminService.updateEvent(editingEvent.dbId, {
          title: newEvent.title.trim(),
          description: newEvent.description.trim(),
          category_id: newEvent.category_id || null,
          image_url: imageUrl,
          venue: newEvent.venue.trim(),
          city: newEvent.city.trim(),
          event_date: newEvent.event_date,
          start_time: newEvent.start_time || '19:00',
          ticket_price: Math.max(0, Number(newEvent.ticket_price) || 0),
          total_seats: seats,
          available_seats: seats - bookedCount,
          status: newEvent.status || 'active',
        });
        setStatusMsg(`Updated "${newEvent.title.trim()}" successfully.`);
      } else {
        const slug = `${newEvent.title
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`;

        await adminService.createEvent({
          title: newEvent.title.trim(),
          slug,
          description: newEvent.description.trim(),
          category_id: newEvent.category_id || null,
          image_url: imageUrl,
          venue: newEvent.venue.trim(),
          city: newEvent.city.trim(),
          event_date: newEvent.event_date,
          start_time: newEvent.start_time || '19:00',
          ticket_price: Math.max(0, Number(newEvent.ticket_price) || 0),
          total_seats: seats,
          available_seats: seats,
          status: 'active',
        });
        setStatusMsg('Event created successfully.');
      }

      setShowAddModal(false);
      setEditingEvent(null);
      setImageFile(null);
      await loadAll({ silent: true });
    } catch (err) {
      setError(err.message || (editingEvent ? 'Could not update event.' : 'Could not create event.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteEvent = async (ev) => {
    if (!window.confirm(`Delete event "${ev.title}"? Events with bookings cannot be deleted.`)) {
      return;
    }
    setError('');
    setStatusMsg('');
    try {
      await adminService.deleteEvent(ev.dbId);
      setStatusMsg(`Deleted "${ev.title}".`);
      await loadAll({ silent: true });
    } catch (err) {
      setError(err.message || 'Could not delete event (check if bookings exist).');
    }
  };

  return (
    <Layout showFooter={false}>
      <div className="mx-auto flex min-h-screen max-w-[1440px] flex-col gap-6 px-4 pt-24 pb-12 lg:flex-row lg:px-8">
        {/* Sidebar */}
        <aside className="card-neon h-fit w-full shrink-0 rounded-2xl p-4 lg:sticky lg:top-24 lg:w-64">
          <div className="mb-3 flex items-center justify-between px-3">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-muted">
              Admin Console
            </p>
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                realtimeStatus === 'SUBSCRIBED'
                  ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300'
                  : realtimeStatus === 'CHANNEL_ERROR' || realtimeStatus === 'TIMED_OUT'
                  ? 'border-red-500/35 bg-red-500/10 text-red-300'
                  : 'border-amber-500/35 bg-amber-500/10 text-amber-300'
              }`}
              title={`Realtime status: ${realtimeStatus}`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  realtimeStatus === 'SUBSCRIBED'
                    ? 'animate-pulse bg-emerald-400'
                    : realtimeStatus === 'CHANNEL_ERROR' || realtimeStatus === 'TIMED_OUT'
                    ? 'bg-red-400'
                    : 'animate-pulse bg-amber-400'
                }`}
              />
              {realtimeStatus === 'SUBSCRIBED' ? 'LIVE' : realtimeStatus === 'IDLE' ? 'SYNC' : 'CONNECTING'}
            </span>
          </div>

          <nav className="space-y-1 text-sm">
            {[
              { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
              { id: 'events', label: 'Manage Events', icon: CalendarDays, badge: eventsList.length },
              { id: 'bookings', label: 'Bookings', icon: Ticket, badge: bookingsList.length },
              {
                id: 'messages',
                label: 'Messages',
                icon: Mail,
                badge: messages.filter((m) => m.status === 'unread').length,
              },
              { id: 'logs', label: 'Activity Logs', icon: Activity, badge: logs.length },
            ].map((item) => {
              const Icon = item.icon;
              const active = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveNav(item.id)}
                  className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left font-medium transition-all cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-[#00D4FF]/18 to-[#A855F7]/18 text-[#00D4FF] shadow-[0_0_16px_rgba(0,212,255,0.14)]'
                      : 'text-secondary hover:bg-main hover:text-main'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </span>
                  {typeof item.badge === 'number' && (
                    <span className="rounded-full bg-main/90 px-2 py-0.5 text-[11px] font-semibold text-muted">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}

            <Link
              to="/admin/verify"
              className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left font-medium text-secondary transition-colors hover:bg-main hover:text-[#A855F7]"
            >
              <QrCode className="h-4 w-4" />
              <span>QR Verification</span>
            </Link>
          </nav>

          {/* Quick Actions */}
          <div className="mt-5 border-t border-subtle pt-4">
            <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-widest text-muted">
              Quick Actions
            </p>
            <div className="space-y-1.5 text-xs">
              <button
                type="button"
                onClick={openAddModal}
                className="flex w-full items-center gap-2.5 rounded-xl border border-[#00D4FF]/25 bg-[#00D4FF]/8 px-3 py-2 font-medium text-[#00D4FF] transition-colors hover:bg-[#00D4FF]/15 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Create New Event
              </button>
              <button
                type="button"
                onClick={handleExportCSV}
                className="flex w-full items-center gap-2.5 rounded-xl border border-subtle bg-main/70 px-3 py-2 font-medium text-secondary transition-colors hover:border-[#A855F7]/40 hover:text-main cursor-pointer"
              >
                <Download className="h-3.5 w-3.5 text-[#A855F7]" />
                Export Bookings CSV
              </button>
              <Link
                to="/events"
                className="flex w-full items-center justify-between rounded-xl border border-subtle bg-main/70 px-3 py-2 font-medium text-secondary transition-colors hover:border-[#3B82F6]/40 hover:text-main"
              >
                <span className="flex items-center gap-2.5">
                  <Sparkles className="h-3.5 w-3.5 text-[#3B82F6]" />
                  Preview Live Events
                </span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1 space-y-6">
          {/* Header Banner */}
          <div className="relative overflow-hidden rounded-2xl border border-[#00D4FF]/25 bg-gradient-to-br from-[#0A0F1F] via-[#0d1228] to-[#1a0b2e] p-5 sm:p-6 shadow-[0_0_32px_rgba(59,130,246,0.14)]">
            <div className="pointer-events-none absolute -top-20 -right-16 h-56 w-56 rounded-full bg-[#A855F7]/18 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 left-12 h-52 w-52 rounded-full bg-[#00D4FF]/14 blur-3xl" />

            <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <div className="mb-1.5 inline-flex items-center gap-2 rounded-full border border-[#00D4FF]/30 bg-[#00D4FF]/10 px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#00D4FF]">
                  <TrendingUp className="h-3 w-3" />
                  Command Center
                </div>
                <h1 className="font-heading text-2xl font-bold text-main sm:text-3xl">
                  Admin <span className="text-neon-gradient">Dashboard</span>
                </h1>
                <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-secondary sm:text-sm">
                  <span>Real-time bookings, events &amp; seat capacity via Supabase.</span>
                  {lastUpdated && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-muted">
                      <Clock className="h-3 w-3" />
                      Synced {lastUpdated.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  )}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => loadAll({ silent: true })}
                  disabled={refreshing || loading}
                  className="inline-flex items-center gap-2 rounded-xl border border-subtle bg-main/80 px-3.5 py-2.5 text-xs font-semibold text-main transition-colors hover:border-[#00D4FF]/50 hover:text-[#00D4FF] disabled:opacity-50 cursor-pointer"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
                  Refresh
                </button>
                <GlowButton onClick={openAddModal} icon={Plus} iconPosition="left">
                  Add Event
                </GlowButton>
              </div>
            </div>

            {/* First-Look Today Strip */}
            <div className="relative mt-5 grid grid-cols-2 gap-3 border-t border-white/10 pt-4 sm:grid-cols-4">
              {[
                {
                  label: 'Booked Today',
                  value: loading ? '—' : analytics.todayBookingsCount,
                  sub: 'reservations',
                  accent: 'text-[#00D4FF]',
                },
                {
                  label: "Today's Tickets",
                  value: loading ? '—' : analytics.todayTickets,
                  sub: 'confirmed seats',
                  accent: 'text-[#A855F7]',
                },
                {
                  label: "Today's Revenue",
                  value: loading ? '—' : formatCurrency(analytics.todayRevenue),
                  sub: 'confirmed total',
                  accent: 'text-emerald-300',
                },
                {
                  label: 'Checked In Today',
                  value: loading ? '—' : analytics.checkedInToday,
                  sub: 'QR verified',
                  accent: 'text-sky-300',
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-white/8 bg-black/35 px-3.5 py-2.5 backdrop-blur-sm"
                >
                  <p className="text-[11px] font-medium uppercase tracking-wider text-muted">
                    {item.label}
                  </p>
                  <p className={`mt-1 font-heading text-xl font-bold sm:text-2xl ${item.accent}`}>
                    {item.value}
                  </p>
                  <p className="text-[10px] text-secondary">{item.sub}</p>
                </div>
              ))}
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs text-red-300">
              {error}
            </div>
          )}
          {statusMsg && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{statusMsg}</span>
            </div>
          )}

          {/* 4 Primary KPI Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                label: 'Total Events',
                val: stats?.total_events ?? eventsList.length,
                sub: `${analytics.activeEventsCount} active now`,
                icon: CalendarDays,
                glow: 'from-[#00D4FF]/20 to-[#3B82F6]/10 text-[#00D4FF]',
              },
              {
                label: 'Confirmed Bookings',
                val: stats?.confirmed_bookings ?? 0,
                sub: `${analytics.cancelledBookingsCount} cancelled in recent`,
                icon: Ticket,
                glow: 'from-[#A855F7]/20 to-[#6D28D9]/10 text-[#c084fc]',
              },
              {
                label: 'Total Users',
                val: stats?.total_users ?? 0,
                sub: 'registered accounts',
                icon: Users,
                glow: 'from-[#3B82F6]/20 to-[#00D4FF]/10 text-[#60a5fa]',
              },
              {
                label: 'Total Revenue',
                val: formatCurrency(stats?.total_revenue ?? 0),
                sub: `${analytics.occupancyPct}% seats reserved`,
                icon: IndianRupee,
                glow: 'from-emerald-500/20 to-[#00D4FF]/10 text-emerald-300',
              },
            ].map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05, duration: 0.35 }}
                  className="card-neon rounded-2xl p-5 transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-secondary">{stat.label}</span>
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br ${stat.glow}`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                  </div>
                  <div className="mt-3 font-heading text-3xl font-bold text-[#00D4FF]">
                    {loading ? '—' : stat.val}
                  </div>
                  <p className="mt-1 text-[11px] text-muted">{stat.sub}</p>
                </motion.div>
              );
            })}
          </div>

          {/* Visual Insights Row (Dashboard overview only) */}
          {activeNav === 'dashboard' && (
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
              {/* 7-Day Ticket Trend */}
              <div className="card-neon rounded-2xl p-5 xl:col-span-3">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h2 className="font-heading text-lg font-bold text-main">
                      7-Day Ticket Trend
                    </h2>
                    <p className="text-xs text-muted">
                      Confirmed tickets from your latest {bookingsList.length} bookings
                    </p>
                  </div>
                  <span className="rounded-full border border-[#00D4FF]/30 bg-[#00D4FF]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#00D4FF]">
                    {analytics.days.reduce((s, d) => s + d.tickets, 0)} tickets
                  </span>
                </div>

                <div className="flex h-44 items-end gap-2 sm:gap-3">
                  {analytics.days.map((day) => {
                    const heightPct =
                      day.tickets > 0 ? Math.max(12, Math.round((day.tickets / analytics.maxDayTickets) * 100)) : 4;
                    return (
                      <div
                        key={day.key}
                        className="group relative flex flex-1 flex-col items-center gap-2"
                      >
                        <div className="pointer-events-none absolute -top-11 z-10 hidden whitespace-nowrap rounded-lg border border-[#00D4FF]/40 bg-[#0A0F1F] px-2.5 py-1 text-[10px] font-medium text-main shadow-lg group-hover:block">
                          {day.tickets} ticket(s) · {formatCurrency(day.revenue)}
                        </div>
                        <span className="text-[10px] font-semibold text-secondary">
                          {day.tickets > 0 ? day.tickets : ''}
                        </span>
                        <div className="flex h-32 w-full items-end overflow-hidden rounded-t-lg bg-white/[0.03]">
                          <motion.div
                            initial={{ height: 0 }}
                            animate={{ height: `${heightPct}%` }}
                            transition={{ duration: 0.6, ease: 'easeOut' }}
                            className={`w-full rounded-t-lg ${
                              day.tickets > 0
                                ? 'bg-gradient-to-t from-[#6D28D9] via-[#3B82F6] to-[#00D4FF] shadow-[0_0_16px_rgba(0,212,255,0.3)]'
                                : 'bg-white/10'
                            }`}
                          />
                        </div>
                        <span
                          className={`text-[11px] font-medium ${
                            day.label === 'Today' ? 'text-[#00D4FF]' : 'text-muted'
                          }`}
                        >
                          {day.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Seat Capacity & Occupancy */}
              <div className="card-neon rounded-2xl p-5 xl:col-span-2">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h2 className="font-heading text-lg font-bold text-main">Seat Occupancy</h2>
                    <p className="text-xs text-muted">
                      {analytics.totalBookedSeats.toLocaleString('en-IN')} /{' '}
                      {analytics.totalSeatsAll.toLocaleString('en-IN')} total seats filled
                    </p>
                  </div>
                  <span className="font-heading text-lg font-bold text-[#A855F7]">
                    {analytics.occupancyPct}%
                  </span>
                </div>

                <div className="space-y-3.5">
                  {analytics.topEvents.length === 0 ? (
                    <p className="py-6 text-center text-xs text-muted">No events found.</p>
                  ) : (
                    analytics.topEvents.map((ev) => {
                      const barColor =
                        ev.pct >= 90
                          ? 'from-rose-500 to-amber-400'
                          : ev.pct >= 50
                          ? 'from-[#A855F7] to-[#00D4FF]'
                          : 'from-[#3B82F6] to-emerald-400';
                      return (
                        <div key={ev.dbId}>
                          <div className="mb-1 flex items-center justify-between gap-2 text-xs">
                            <span className="truncate font-medium text-main">{ev.title}</span>
                            <span className="shrink-0 text-[11px] text-secondary">
                              {ev.booked}/{ev.totalSeats} ({ev.pct}%)
                            </span>
                          </div>
                          <div className="h-2 overflow-hidden rounded-full bg-white/8">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${Math.max(ev.booked > 0 ? 3 : 0, ev.pct)}%` }}
                              transition={{ duration: 0.6, ease: 'easeOut' }}
                              className={`h-full rounded-full bg-gradient-to-r ${barColor}`}
                            />
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Event Management Table */}
          {(activeNav === 'dashboard' || activeNav === 'events') && (
            <div className="card-neon overflow-hidden rounded-2xl">
              <div className="flex flex-col gap-3 border-b border-subtle px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <h2 className="font-heading text-lg font-bold text-main">
                  Event Management ({filteredEvents.length})
                </h2>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
                    <input
                      id="admin-search-events"
                      name="event_search"
                      type="text"
                      placeholder="Search events..."
                      value={eventSearch}
                      onChange={(e) => setEventSearch(e.target.value)}
                      className="w-44 rounded-xl border border-subtle bg-main py-1.5 pl-8 pr-3 text-xs text-main placeholder:text-muted focus:border-[#00D4FF] focus:outline-none sm:w-52"
                    />
                  </div>
                  <select
                    id="admin-filter-event-status"
                    name="event_status_filter"
                    aria-label="Filter events by status"
                    value={eventStatusFilter}
                    onChange={(e) => setEventStatusFilter(e.target.value)}
                    className="rounded-xl border border-subtle bg-main px-2.5 py-1.5 text-xs text-main focus:border-[#00D4FF] focus:outline-none"
                  >
                    <option value="all">All Status</option>
                    <option value="active">Active</option>
                    <option value="draft">Draft</option>
                    <option value="cancelled">Cancelled</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-main text-xs uppercase text-muted">
                    <tr>
                      <th className="px-5 py-3">Event</th>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3">City</th>
                      <th className="px-4 py-3">Price</th>
                      <th className="px-4 py-3">Capacity</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-5 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-subtle">
                    {filteredEvents.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-6 py-8 text-center text-xs text-muted">
                          No events match your current search/filter.
                        </td>
                      </tr>
                    ) : (
                      filteredEvents.map((ev) => {
                        const booked = Math.max(0, Number(ev.totalSeats || 0) - Number(ev.seatsAvailable || 0));
                        const pct = ev.totalSeats > 0 ? Math.round((booked / ev.totalSeats) * 100) : 0;
                        return (
                          <tr key={ev.dbId} className="transition-colors hover:bg-[#3B82F6]/6">
                            <td className="px-5 py-3">
                              <div className="flex items-center gap-3">
                                <img
                                  src={ev.image || '/images/hero-stage.jpg'}
                                  alt={ev.title}
                                  className="h-10 w-14 shrink-0 rounded-lg border border-subtle object-cover"
                                />
                                <div>
                                  <p className="font-semibold text-main">{ev.title}</p>
                                  <p className="text-[11px] text-muted">{ev.date}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-secondary">{ev.category}</td>
                            <td className="px-4 py-3 text-secondary">{ev.location}</td>
                            <td className="px-4 py-3 font-semibold text-[#00D4FF]">
                              {formatCurrency(ev.price)}
                            </td>
                            <td className="px-4 py-3">
                              <div className="w-28">
                                <div className="flex justify-between text-[11px] text-secondary">
                                  <span>{ev.seatsAvailable} left</span>
                                  <span>{pct}%</span>
                                </div>
                                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10">
                                  <div
                                    className="h-full rounded-full bg-gradient-to-r from-[#00D4FF] to-[#A855F7]"
                                    style={{ width: `${Math.max(booked > 0 ? 4 : 0, pct)}%` }}
                                  />
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-medium capitalize ${
                                  STATUS_BADGE[ev.status] || 'border-subtle text-secondary'
                                }`}
                              >
                                {ev.status || 'active'}
                              </span>
                            </td>
                            <td className="px-5 py-3 text-right">
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  aria-label={`Edit ${ev.title}`}
                                  onClick={() => handleEditOpen(ev)}
                                  className="inline-flex rounded-lg p-1.5 text-muted hover:bg-[#3B82F6]/15 hover:text-[#00D4FF] cursor-pointer"
                                >
                                  <Pencil className="h-4 w-4" />
                                </button>
                                <button
                                  type="button"
                                  aria-label={`Delete ${ev.title}`}
                                  onClick={() => handleDeleteEvent(ev)}
                                  className="inline-flex rounded-lg p-1.5 text-muted hover:bg-red-500/15 hover:text-red-400 cursor-pointer"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Manage Bookings Table */}
          {(activeNav === 'dashboard' || activeNav === 'bookings') && (
            <div className="card-neon overflow-hidden rounded-2xl">
              <div className="flex flex-col gap-3 border-b border-subtle px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <h2 className="font-heading text-lg font-bold text-main">
                  Recent Bookings ({filteredBookings.length})
                </h2>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
                    <input
                      id="admin-search-bookings"
                      name="booking_search"
                      type="text"
                      placeholder="Code, attendee, event..."
                      value={bookingSearch}
                      onChange={(e) => setBookingSearch(e.target.value)}
                      className="w-44 rounded-xl border border-subtle bg-main py-1.5 pl-8 pr-3 text-xs text-main placeholder:text-muted focus:border-[#00D4FF] focus:outline-none sm:w-52"
                    />
                  </div>
                  <select
                    id="admin-filter-booking-status"
                    name="booking_status_filter"
                    aria-label="Filter bookings by status"
                    value={bookingStatusFilter}
                    onChange={(e) => setBookingStatusFilter(e.target.value)}
                    className="rounded-xl border border-subtle bg-main px-2.5 py-1.5 text-xs text-main focus:border-[#00D4FF] focus:outline-none"
                  >
                    <option value="all">All Status</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="used">Checked In</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto">
                {filteredBookings.length === 0 ? (
                  <p className="px-6 py-8 text-center text-xs text-muted">
                    No bookings match your current search/filter.
                  </p>
                ) : (
                  <table className="w-full text-left text-sm">
                    <thead className="bg-main text-xs uppercase text-muted">
                      <tr>
                        <th className="px-5 py-3">Code</th>
                        <th className="px-4 py-3">Event</th>
                        <th className="px-4 py-3">Attendee</th>
                        <th className="px-4 py-3">Qty</th>
                        <th className="px-4 py-3">Total</th>
                        <th className="px-4 py-3">Booking</th>
                        <th className="px-4 py-3">Ticket</th>
                        <th className="px-5 py-3 text-right">Booked</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-subtle">
                      {filteredBookings.map((b) => (
                        <tr key={b.id} className="transition-colors hover:bg-[#3B82F6]/6">
                          <td className="px-5 py-3 font-mono text-xs font-semibold text-[#00D4FF]">
                            {b.booking_code}
                          </td>
                          <td className="px-4 py-3 font-medium text-main">{b.events?.title}</td>
                          <td className="px-4 py-3 text-xs text-secondary">
                            <p className="text-main">{b.profiles?.full_name || 'Guest'}</p>
                            <p className="text-[11px] text-muted">{b.profiles?.email}</p>
                          </td>
                          <td className="px-4 py-3 text-secondary">{b.ticket_quantity}</td>
                          <td className="px-4 py-3 font-semibold text-main">
                            {formatCurrency(b.total_amount)}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-medium capitalize ${
                                STATUS_BADGE[b.booking_status] || 'border-subtle text-secondary'
                              }`}
                            >
                              {b.booking_status}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-medium capitalize ${
                                STATUS_BADGE[b.ticket_status] || 'border-subtle text-secondary'
                              }`}
                            >
                              {b.ticket_status || 'valid'}
                            </span>
                          </td>
                          <td className="px-5 py-3 text-right text-xs text-muted">
                            {formatRelativeTime(b.created_at)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {/* Contact Messages Inbox */}
          {activeNav === 'messages' && (
            <div className="overflow-hidden rounded-2xl border border-subtle bg-surface">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-subtle px-6 py-4">
                <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-main">
                  <Mail className="h-4 w-4 text-[#00D4FF]" />
                  <span>Contact Messages ({messages.length})</span>
                </h2>
                <span className="rounded-full border border-[#00D4FF]/35 bg-[#00D4FF]/10 px-3 py-1 text-[11px] font-semibold text-[#00D4FF]">
                  {messages.filter((m) => m.status === 'unread').length} unread
                </span>
              </div>

              {messageError && (
                <div
                  role="alert"
                  className="border-b border-amber-500/30 bg-amber-500/10 px-6 py-3 text-xs text-amber-300"
                >
                  {messageError}
                </div>
              )}

              <div className="divide-y divide-subtle">
                {messages.length === 0 ? (
                  <p className="px-6 py-10 text-center text-xs text-muted">
                    No contact messages yet.
                  </p>
                ) : (
                  messages.map((msg) => {
                    const isUpdating = updatingMsgId === msg.id;
                    const statusStyle =
                      msg.status === 'replied'
                        ? 'border-emerald-500/35 bg-emerald-500/12 text-emerald-300'
                        : msg.status === 'read'
                        ? 'border-sky-500/35 bg-sky-500/12 text-sky-300'
                        : 'border-[#A855F7]/45 bg-[#A855F7]/15 text-[#E9D5FF]';

                    const handleStatus = async (nextStatus) => {
                      if (isUpdating) return;
                      const prev = messages;
                      setMessageError('');
                      setUpdatingMsgId(msg.id);
                      setMessages((list) =>
                        list.map((m) => (m.id === msg.id ? { ...m, status: nextStatus } : m))
                      );
                      try {
                        await contactService.updateMessageStatus(msg.id, nextStatus);
                      } catch (err) {
                        setMessages(prev);
                        setMessageError(err?.message || 'Could not update message status.');
                      } finally {
                        setUpdatingMsgId(null);
                      }
                    };

                    const mailtoHref = `mailto:${encodeURIComponent(msg.email)}?subject=${encodeURIComponent(
                      `Re: ${msg.subject || 'ENGLORAY Inquiry'}`
                    )}`;

                    return (
                      <div key={msg.id} className="px-6 py-4 transition-colors hover:bg-white/[0.02]">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-heading text-sm font-bold text-main">
                                {msg.name}
                              </span>
                              <span className="text-xs text-[#00D4FF]">{msg.email}</span>
                              <span
                                className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${statusStyle}`}
                              >
                                {msg.status}
                              </span>
                            </div>
                            <p className="mt-1 text-xs font-semibold text-secondary">
                              {msg.subject || 'General Inquiry'}
                            </p>
                          </div>
                          <span className="text-[11px] text-muted">
                            {new Date(msg.created_at).toLocaleString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>

                        <p className="mt-2.5 whitespace-pre-wrap rounded-xl border border-subtle bg-main/60 px-4 py-3 text-xs leading-relaxed text-secondary">
                          {msg.message}
                        </p>

                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          {msg.status === 'unread' && (
                            <button
                              type="button"
                              disabled={isUpdating}
                              onClick={() => handleStatus('read')}
                              className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/40 bg-sky-500/10 px-3 py-1.5 text-[11px] font-semibold text-sky-300 transition hover:bg-sky-500/20 disabled:opacity-50 cursor-pointer"
                            >
                              <MailCheck className="h-3.5 w-3.5" />
                              Mark Read
                            </button>
                          )}
                          {msg.status !== 'replied' && (
                            <button
                              type="button"
                              disabled={isUpdating}
                              onClick={() => handleStatus('replied')}
                              className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-[11px] font-semibold text-emerald-300 transition hover:bg-emerald-500/20 disabled:opacity-50 cursor-pointer"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Mark Replied
                            </button>
                          )}
                          <a
                            href={mailtoHref}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#00D4FF]/40 bg-[#00D4FF]/10 px-3 py-1.5 text-[11px] font-semibold text-[#00D4FF] transition hover:bg-[#00D4FF]/20"
                          >
                            <Reply className="h-3.5 w-3.5" />
                            Reply via Email
                          </a>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* Activity Logs */}
          {activeNav === 'logs' && (
            <div className="card-neon overflow-hidden rounded-2xl">
              <div className="border-b border-subtle px-5 py-4">
                <h2 className="font-heading text-lg font-bold text-main">
                  Admin Activity Logs ({logs.length})
                </h2>
              </div>
              <div className="divide-y divide-subtle">
                {logs.length === 0 ? (
                  <p className="px-6 py-8 text-center text-xs text-muted">No activity logs yet.</p>
                ) : (
                  logs.map((log) => (
                    <div
                      key={log.id}
                      className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-xs text-secondary hover:bg-[#3B82F6]/5"
                    >
                      <div>
                        <span className="rounded-md bg-[#00D4FF]/12 px-2 py-0.5 font-mono font-semibold text-[#00D4FF]">
                          {log.action}
                        </span>{' '}
                        on <span className="font-medium text-main">{log.entity_type}</span>{' '}
                        <span className="text-muted">({log.entity_id})</span>
                      </div>
                      <span className="text-[11px] text-muted">
                        {formatRelativeTime(log.created_at)}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Create / Edit Event Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <motion.form
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            onSubmit={handleSaveEvent}
            className="relative w-full max-w-md space-y-3.5 rounded-2xl border border-glow bg-surface p-6 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => {
                setShowAddModal(false);
                setEditingEvent(null);
              }}
              className="absolute right-4 top-4 text-secondary hover:text-main cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
            <h3 className="font-heading text-xl font-bold text-main">
              {editingEvent ? 'Edit Event' : 'Add New Event'}
            </h3>
            <input
              id="admin-event-title"
              name="title"
              type="text"
              required
              placeholder="Event Title"
              value={newEvent.title}
              onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
              className="w-full rounded-xl border border-subtle bg-main px-4 py-2.5 text-sm text-main focus:border-[#3B82F6] focus:outline-none"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                id="admin-event-category"
                name="category_id"
                value={newEvent.category_id}
                onChange={(e) => setNewEvent({ ...newEvent, category_id: e.target.value })}
                className="w-full rounded-xl border border-subtle bg-main px-3 py-2.5 text-sm text-main focus:border-[#3B82F6] focus:outline-none"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              <input
                id="admin-event-city"
                name="city"
                type="text"
                required
                placeholder="City"
                value={newEvent.city}
                onChange={(e) => setNewEvent({ ...newEvent, city: e.target.value })}
                className="w-full rounded-xl border border-subtle bg-main px-4 py-2.5 text-sm text-main focus:border-[#3B82F6] focus:outline-none"
              />
            </div>
            <input
              id="admin-event-venue"
              name="venue"
              type="text"
              required
              placeholder="Venue Name"
              value={newEvent.venue}
              onChange={(e) => setNewEvent({ ...newEvent, venue: e.target.value })}
              className="w-full rounded-xl border border-subtle bg-main px-4 py-2.5 text-sm text-main focus:border-[#3B82F6] focus:outline-none"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                id="admin-event-date"
                name="event_date"
                type="date"
                required
                value={newEvent.event_date}
                onChange={(e) => setNewEvent({ ...newEvent, event_date: e.target.value })}
                className="w-full rounded-xl border border-subtle bg-main px-3 py-2.5 text-sm text-main focus:border-[#3B82F6] focus:outline-none"
              />
              <input
                id="admin-event-time"
                name="start_time"
                type="time"
                required
                value={newEvent.start_time}
                onChange={(e) => setNewEvent({ ...newEvent, start_time: e.target.value })}
                className="w-full rounded-xl border border-subtle bg-main px-3 py-2.5 text-sm text-main focus:border-[#3B82F6] focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                id="admin-event-price"
                name="ticket_price"
                type="number"
                min="0"
                placeholder="Price (₹)"
                value={newEvent.ticket_price}
                onChange={(e) => setNewEvent({ ...newEvent, ticket_price: e.target.value })}
                className="w-full rounded-xl border border-subtle bg-main px-4 py-2.5 text-sm text-main focus:border-[#3B82F6] focus:outline-none"
              />
              <input
                id="admin-event-seats"
                name="total_seats"
                type="number"
                min="1"
                placeholder="Total Seats"
                value={newEvent.total_seats}
                onChange={(e) => setNewEvent({ ...newEvent, total_seats: e.target.value })}
                className="w-full rounded-xl border border-subtle bg-main px-4 py-2.5 text-sm text-main focus:border-[#3B82F6] focus:outline-none"
              />
            </div>
            <textarea
              id="admin-event-description"
              name="description"
              rows={2}
              placeholder="Event Description"
              value={newEvent.description}
              onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
              className="w-full rounded-xl border border-subtle bg-main px-4 py-2 text-sm text-main focus:border-[#3B82F6] focus:outline-none"
            />
            {editingEvent && (
              <select
                id="admin-event-status"
                name="status"
                aria-label="Event status"
                value={newEvent.status || 'active'}
                onChange={(e) => setNewEvent({ ...newEvent, status: e.target.value })}
                className="w-full rounded-xl border border-subtle bg-main px-3 py-2.5 text-sm text-main focus:border-[#3B82F6] focus:outline-none"
              >
                <option value="active">Status: Active</option>
                <option value="draft">Status: Draft</option>
                <option value="cancelled">Status: Cancelled</option>
                <option value="completed">Status: Completed</option>
              </select>
            )}
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-glow bg-main px-4 py-2.5 text-xs text-secondary hover:text-main">
              <Upload className="h-4 w-4 text-[#00D4FF]" />
              <span>{imageFile ? imageFile.name : 'Upload Event Image (WebP/JPEG/PNG, max 5MB)'}</span>
              <input
                id="admin-event-image"
                name="image"
                type="file"
                accept="image/webp,image/jpeg,image/png"
                className="hidden"
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              />
            </label>
            <GlowButton type="submit" disabled={saving} icon={saving ? Loader2 : editingEvent ? Pencil : Plus} className="w-full">
              {saving ? 'Saving Event...' : editingEvent ? 'Save Changes' : 'Create Event'}
            </GlowButton>
          </motion.form>
        </div>
      )}
    </Layout>
  );
}
