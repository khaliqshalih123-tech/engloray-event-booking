import { supabase, isSupabaseConfigured } from './supabaseClient';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function formatTime(t) {
  if (!t) return '';
  const [hh, mm] = String(t).split(':');
  const h = Number(hh);
  if (Number.isNaN(h)) return String(t);
  const period = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return `${h12}:${mm || '00'} ${period}`;
}

function formatDate(d) {
  if (!d) return '';
  const dt = new Date(`${d}T00:00:00`);
  if (Number.isNaN(dt.getTime())) return String(d);
  return dt.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

export function mapEventRow(e) {
  if (!e) return null;
  const catName = e.categories?.name || 'Events';
  return {
    id: e.slug || e.id,
    dbId: e.id,
    slug: e.slug,
    title: e.title,
    category: catName,
    categoryId: e.category_id,
    badge: catName.toUpperCase(),
    date: formatDate(e.event_date),
    time: formatTime(e.start_time),
    isoDate: e.event_date,
    rawStartTime: e.start_time,
    location: e.city,
    venue: e.venue ? `${e.venue}, ${e.city}` : e.city,
    rawVenue: e.venue,
    price: Number(e.ticket_price ?? 0),
    seatsAvailable: Number(e.available_seats ?? 0),
    totalSeats: Number(e.total_seats ?? 0),
    status: e.status,
    image: e.image_url || '/images/hero-stage.jpg',
    description: e.description || '',
    featured: true,
    rating: 4.8,
    reviews: 'Verified Event',
    organizer: {
      name: 'ENGLORAY Official',
      verified: true,
      eventsHosted: 'Verified',
    },
    highlights: [
      'Instant cryptographic QR ticket upon reservation',
      'Live server-verified seat availability',
      'Downloadable PDF reservation pass',
      'Dedicated venue support & check-in',
    ],
  };
}

export const eventService = {
  async listCategories() {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error('Supabase is not configured.');
    }
    const { data, error } = await supabase
      .from('categories')
      .select('id, name, slug, description, image_url')
      .order('name', { ascending: true });
    if (error) throw error;
    return data || [];
  },

  async listEvents({ search, category, city, sortBy, includeAllStatuses = false } = {}) {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error('Supabase is not configured.');
    }

    let query = supabase
      .from('events')
      .select('*, categories(id, name, slug)');

    if (!includeAllStatuses) {
      query = query.eq('status', 'active');
    }

    if (city && city !== 'All Locations') {
      query = query.eq('city', city);
    }

    if (search && search.trim()) {
      const q = search.trim();
      query = query.or(`title.ilike.%${q}%,city.ilike.%${q}%,venue.ilike.%${q}%`);
    }

    if (sortBy === 'price-asc') {
      query = query.order('ticket_price', { ascending: true });
    } else if (sortBy === 'price-desc') {
      query = query.order('ticket_price', { ascending: false });
    } else {
      query = query.order('event_date', { ascending: true });
    }

    const { data, error } = await query;
    if (error) throw error;

    const mapped = (data || []).map(mapEventRow);
    if (category && category !== 'All') {
      return mapped.filter(
        (e) => e.category.toLowerCase() === category.toLowerCase()
      );
    }
    return mapped;
  },

  async getEventBySlugOrId(slugOrId) {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error('Supabase is not configured.');
    }
    const key = String(slugOrId || '').trim();
    if (!key) return null;

    let query = supabase
      .from('events')
      .select('*, categories(id, name, slug)');

    if (UUID_REGEX.test(key)) {
      query = query.eq('id', key);
    } else {
      query = query.eq('slug', key);
    }

    const { data, error } = await query.maybeSingle();
    if (error) throw error;
    return mapEventRow(data);
  },
};
