import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, Filter, MapPin, Search, SlidersHorizontal, X } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { EventCard } from '../components/events/EventCard';
import { GlowButton } from '../components/buttons/GlowButton';
import { staggerContainer } from '../components/animations/variants';
import { eventService } from '../services/eventService';
import { useCardScrollShine } from '../hooks/useCardScrollShine';
import { useSupabaseRealtime } from '../hooks/useSupabaseRealtime';

export default function EventsPage() {
  useCardScrollShine();
  const [searchParams, setSearchParams] = useSearchParams();

  const [allEvents, setAllEvents] = useState([]);
  const [categories, setCategories] = useState(['All']);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [location, setLocation] = useState('All Locations');
  const [dateFilter, setDateFilter] = useState('Any Date');
  const [priceRange, setPriceRange] = useState('All');
  const [sortBy, setSortBy] = useState('featured');
  const [visibleCount, setVisibleCount] = useState(9);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError('');

    Promise.all([eventService.listEvents(), eventService.listCategories()])
      .then(([eventsData, catData]) => {
        if (!active) return;
        setAllEvents(eventsData);
        setCategories(['All', ...catData.map((c) => c.name)]);
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(err.message || 'Unable to load events from Supabase.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const refreshEventsSilent = () => {
    Promise.all([eventService.listEvents(), eventService.listCategories()])
      .then(([eventsData, catData]) => {
        setAllEvents(eventsData);
        setCategories(['All', ...catData.map((c) => c.name)]);
      })
      .catch(() => {});
  };

  useSupabaseRealtime({
    channelName: 'public-events-page',
    subscriptions: [{ table: 'events' }, { table: 'categories' }],
    onChange: refreshEventsSilent,
    debounceMs: 250,
  });

  // Derive locations dynamically from live database events
  const locations = useMemo(() => {
    const cities = Array.from(new Set(allEvents.map((e) => e.location).filter(Boolean))).sort();
    return ['All Locations', ...cities];
  }, [allEvents]);

  // Sync URL query params (?category=...&search=...)
  useEffect(() => {
    const paramCat = searchParams.get('category');
    const paramSearch = searchParams.get('search');

    if (paramCat !== null) {
      const matched = categories.find(
        (c) => c.toLowerCase() === paramCat.toLowerCase()
      );
      setCategory(matched || paramCat);
    } else {
      setCategory('All');
    }

    setSearch(paramSearch !== null ? paramSearch : '');
    setVisibleCount(9);
  }, [searchParams, categories]);

  const handleCategoryChange = (nextCategory) => {
    setCategory(nextCategory);
    setVisibleCount(9);
    const next = new URLSearchParams(searchParams);
    if (nextCategory === 'All') next.delete('category');
    else next.set('category', nextCategory);
    setSearchParams(next, { replace: true });
  };

  const handleSearchChange = (nextSearch) => {
    setSearch(nextSearch);
    setVisibleCount(9);
    const next = new URLSearchParams(searchParams);
    if (!nextSearch.trim()) next.delete('search');
    else next.set('search', nextSearch);
    setSearchParams(next, { replace: true });
  };

  const filteredEvents = useMemo(() => {
    let list = [...allEvents];

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (ev) =>
          ev.title.toLowerCase().includes(q) ||
          ev.location.toLowerCase().includes(q) ||
          ev.category.toLowerCase().includes(q) ||
          ev.venue.toLowerCase().includes(q)
      );
    }

    if (category !== 'All') {
      list = list.filter(
        (ev) => ev.category.toLowerCase() === category.toLowerCase()
      );
    }

    if (location !== 'All Locations') {
      list = list.filter((ev) => ev.location === location);
    }

    if (dateFilter === '2026') {
      list = list.filter((ev) => String(ev.isoDate).startsWith('2026'));
    } else if (dateFilter === '2027') {
      list = list.filter((ev) => String(ev.isoDate).startsWith('2027'));
    }

    if (priceRange === 'under-800') {
      list = list.filter((ev) => ev.price < 800);
    } else if (priceRange === '800-1200') {
      list = list.filter((ev) => ev.price >= 800 && ev.price <= 1200);
    } else if (priceRange === 'above-1200') {
      list = list.filter((ev) => ev.price > 1200);
    }

    if (sortBy === 'price-asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => b.price - a.price);
    }

    return list;
  }, [allEvents, search, category, location, dateFilter, priceRange, sortBy]);

  const resetFilters = () => {
    setSearch('');
    setCategory('All');
    setLocation('All Locations');
    setDateFilter('Any Date');
    setPriceRange('All');
    setSortBy('featured');
    setSearchParams({});
  };

  const displayedEvents = filteredEvents.slice(0, visibleCount);

  return (
    <Layout>
      {/* Hero Banner */}
      <section className="on-dark relative overflow-hidden border-b border-subtle pt-28 pb-16">
        <div className="pointer-events-none absolute inset-0">
          <img
            src="/images/event-rock.jpg"
            alt="Explore events banner"
            className="h-full w-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#000000]/80 via-[#000000]/75 to-[var(--bg-main)]" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-heading text-4xl font-bold text-white sm:text-5xl"
          >
            Explore <span className="text-neon-gradient">Events</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mt-3 text-sm text-[#94A3B8] sm:text-base"
          >
            Discover extraordinary concerts, festivals, ceremonies, and live
            experiences powered by Supabase.
          </motion.p>

          {/* Search & Dropdown Filter Bar */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18 }}
            className="mx-auto mt-8 max-w-5xl rounded-2xl border border-glow bg-surface p-4 shadow-2xl"
          >
            <div className="flex items-center gap-3 rounded-xl border border-subtle bg-main px-4 py-3">
              <Search className="h-4 w-4 shrink-0 text-[#3B82F6]" />
              <input
                id="events-search"
                name="search"
                type="text"
                value={search}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Search events by name, venue, or city..."
                className="w-full bg-transparent text-sm text-main placeholder:text-muted focus:outline-none"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => handleSearchChange('')}
                  aria-label="Clear search"
                  className="text-muted hover:text-main cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <div className="flex items-center gap-2 rounded-xl border border-subtle bg-main px-3 py-2.5">
                <Filter className="h-4 w-4 shrink-0 text-[#3B82F6]" />
                <select
                  id="events-filter-category"
                  name="category"
                  value={category}
                  onChange={(e) => handleCategoryChange(e.target.value)}
                  aria-label="Filter by category"
                  className="w-full bg-transparent text-xs font-medium text-main focus:outline-none"
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c === 'All' ? 'All Categories' : c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2 rounded-xl border border-subtle bg-main px-3 py-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-[#3B82F6]" />
                <select
                  id="events-filter-location"
                  name="location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  aria-label="Filter by location"
                  className="w-full bg-transparent text-xs font-medium text-main focus:outline-none"
                >
                  {locations.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2 rounded-xl border border-subtle bg-main px-3 py-2.5">
                <Calendar className="h-4 w-4 shrink-0 text-[#3B82F6]" />
                <select
                  id="events-filter-date"
                  name="dateFilter"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  aria-label="Filter by date"
                  className="w-full bg-transparent text-xs font-medium text-main focus:outline-none"
                >
                  <option value="Any Date">Any Date</option>
                  <option value="2026">2026 Events</option>
                  <option value="2027">2027 Events</option>
                </select>
              </div>

              <div className="flex items-center gap-2 rounded-xl border border-subtle bg-main px-3 py-2.5">
                <SlidersHorizontal className="h-4 w-4 shrink-0 text-[#3B82F6]" />
                <select
                  id="events-filter-price"
                  name="priceRange"
                  value={priceRange}
                  onChange={(e) => setPriceRange(e.target.value)}
                  aria-label="Filter by price range"
                  className="w-full bg-transparent text-xs font-medium text-main focus:outline-none"
                >
                  <option value="All">Price Range: All</option>
                  <option value="under-800">Under ₹800</option>
                  <option value="800-1200">₹800 – ₹1,200</option>
                  <option value="above-1200">Above ₹1,200</option>
                </select>
              </div>

              <div className="flex items-center gap-2 rounded-xl border border-subtle bg-main px-3 py-2.5">
                <select
                  id="events-sort"
                  name="sortBy"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  aria-label="Sort events"
                  className="w-full bg-transparent text-xs font-medium text-main focus:outline-none"
                >
                  <option value="featured">Sort: Upcoming</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Category Pills & Results */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategoryChange(cat)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  category.toLowerCase() === cat.toLowerCase()
                    ? 'btn-neon-gradient'
                    : 'border border-subtle bg-surface text-secondary hover:border-[#3B82F6] hover:text-main'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {!loading && (
            <p className="text-xs text-muted">
              Showing <span className="font-semibold text-main">{displayedEvents.length}</span> of{' '}
              <span className="font-semibold text-main">{filteredEvents.length}</span> events
            </p>
          )}
        </div>

        {loadError && (
          <div className="mb-6 rounded-2xl border border-red-500/40 bg-red-500/10 p-5 text-sm text-red-400">
            {loadError}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-80 animate-pulse rounded-2xl border border-subtle bg-surface" />
            ))}
          </div>
        ) : (
          <AnimatePresence mode="wait">
            {filteredEvents.length === 0 ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="card-neon rounded-2xl p-12 text-center"
              >
                <p className="font-heading text-xl font-bold text-main">
                  No matching events found
                </p>
                <p className="mt-2 text-sm text-secondary">
                  Try adjusting your search keywords, category, or city filters.
                </p>
                <div className="mt-6">
                  <GlowButton variant="secondary" onClick={resetFilters}>
                    Reset All Filters
                  </GlowButton>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key={`${category}-${location}-${sortBy}-${priceRange}-${search}`}
                variants={staggerContainer}
                initial="hidden"
                animate="visible"
                className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
              >
                {displayedEvents.map((event) => (
                  <EventCard key={event.dbId || event.id} event={event} />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        )}

        {!loading && visibleCount < filteredEvents.length && (
          <div className="mt-12 text-center">
            <GlowButton
              variant="secondary"
              onClick={() => setVisibleCount((prev) => prev + 6)}
            >
              Load More Events
            </GlowButton>
          </div>
        )}
      </section>
    </Layout>
  );
}
