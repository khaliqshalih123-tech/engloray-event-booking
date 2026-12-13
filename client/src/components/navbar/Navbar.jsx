import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  Home,
  Menu,
  Search,
  X,
  User,
  LayoutDashboard,
  Ticket,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { CATEGORIES } from '../../data/mockData';
import { NotificationBell } from './NotificationBell';

export function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [eventsOpen, setEventsOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (searchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [searchOpen]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    navigate(q ? `/events?search=${encodeURIComponent(q)}` : '/events');
    setSearchQuery('');
  };

  const navLinkClass = ({ isActive }) =>
    `relative text-sm font-medium transition-colors duration-200 hover:text-accent ${
      isActive ? 'text-accent' : 'text-secondary'
    }`;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'glass-nav border-b border-subtle shadow-[0_8px_30px_rgba(0,0,0,0.45)]'
          : 'bg-gradient-to-b from-[#000000]/85 to-transparent border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:h-18 sm:px-6 lg:px-8">
        {/* Left: Official ENGLORAY Logo */}
        <Link
          to="/"
          className="group flex items-center focus:outline-none"
          onClick={() => setMobileOpen(false)}
        >
          <img
            src="/images/engloray-logo.png"
            alt="ENGLORAY"
            className="h-9 w-auto object-contain drop-shadow-[0_0_10px_rgba(0,212,255,0.65)] transition-transform duration-300 group-hover:scale-105 sm:h-11"
          />
        </Link>

        {/* Center: Desktop Nav */}
        <nav className="hidden items-center gap-6 lg:flex" aria-label="Primary">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              isActive
                ? 'btn-neon-gradient inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-semibold'
                : 'inline-flex items-center gap-1.5 text-sm font-medium text-secondary transition-colors hover:text-accent'
            }
          >
            <Home className="h-3.5 w-3.5" />
            <span>Home</span>
          </NavLink>

          {/* Events Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setEventsOpen(true)}
            onMouseLeave={() => setEventsOpen(false)}
          >
            <button
              type="button"
              onClick={() => navigate('/events')}
              className="flex items-center gap-1 text-sm font-medium text-secondary transition-colors hover:text-accent cursor-pointer"
            >
              <span>Events</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-200 ${
                  eventsOpen ? 'rotate-180 text-accent' : ''
                }`}
              />
            </button>
            <AnimatePresence>
              {eventsOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.18 }}
                  className="absolute left-0 top-full w-52 pt-3"
                >
                  <div className="glass-nav overflow-hidden rounded-xl border border-glow p-1.5 shadow-2xl">
                    <Link
                      to="/events"
                      className="block rounded-lg px-3 py-2 text-sm text-secondary transition-colors hover:bg-accent-soft hover:text-accent"
                    >
                      All Events
                    </Link>
                    <Link
                      to="/events?sort=popular"
                      className="block rounded-lg px-3 py-2 text-sm text-secondary transition-colors hover:bg-accent-soft hover:text-accent"
                    >
                      Featured Events
                    </Link>
                    <Link
                      to="/events/rock-live-2026"
                      className="block rounded-lg px-3 py-2 text-sm text-secondary transition-colors hover:bg-accent-soft hover:text-accent"
                    >
                      Concert Music Event
                    </Link>
                    <Link
                      to="/my-bookings"
                      className="block rounded-lg px-3 py-2 text-sm text-secondary transition-colors hover:bg-accent-soft hover:text-accent"
                    >
                      My Bookings
                    </Link>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Categories Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setCategoriesOpen(true)}
            onMouseLeave={() => setCategoriesOpen(false)}
          >
            <button
              type="button"
              className="flex items-center gap-1 text-sm font-medium text-secondary transition-colors hover:text-accent cursor-pointer"
            >
              <span>Categories</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-200 ${
                  categoriesOpen ? 'rotate-180 text-accent' : ''
                }`}
              />
            </button>
            <AnimatePresence>
              {categoriesOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.18 }}
                  className="absolute left-0 top-full w-48 pt-3"
                >
                  <div className="glass-nav overflow-hidden rounded-xl border border-glow p-1.5 shadow-2xl">
                    {CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                      <Link
                        key={cat}
                        to={`/events?category=${encodeURIComponent(cat)}`}
                        className="block rounded-lg px-3 py-2 text-sm text-secondary transition-colors hover:bg-accent-soft hover:text-accent"
                      >
                        {cat}
                      </Link>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <NavLink to="/about" className={navLinkClass}>
            About
          </NavLink>
          <NavLink to="/contact" className={navLinkClass}>
            Contact
          </NavLink>
        </nav>

        {/* Right: Actions */}
        <div className="hidden items-center gap-2.5 lg:flex">
          <button
            type="button"
            aria-label="Search events"
            onClick={() => setSearchOpen((prev) => !prev)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-subtle bg-surface text-secondary transition-all hover:border-[#00D4FF] hover:text-accent cursor-pointer"
          >
            <Search className="h-4 w-4" />
          </button>

          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              <NotificationBell />
              <Link
                to={isAdmin ? '/admin' : '/my-bookings'}
                className="inline-flex items-center gap-1.5 rounded-full border border-glow bg-accent-soft px-4 py-2 text-xs font-semibold text-accent transition-all hover:bg-[#3B82F6]/20"
              >
                {isAdmin ? (
                  <LayoutDashboard className="h-3.5 w-3.5" />
                ) : (
                  <Ticket className="h-3.5 w-3.5" />
                )}
                <span>{user?.name?.split(' ')[0]}</span>
              </Link>
              <button
                type="button"
                onClick={logout}
                aria-label="Logout"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-subtle text-secondary hover:border-red-500/60 hover:text-red-400 cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-full border border-subtle px-5 py-2 text-sm font-medium text-main transition-all hover:border-[#00D4FF] hover:text-accent"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="btn-neon-gradient rounded-full px-5 py-2 text-sm font-semibold transition-transform hover:scale-103 active:scale-97"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>

        {/* Mobile Controls */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            aria-label="Toggle menu"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-glow bg-surface text-accent cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Quick Search Bar */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="glass-nav border-b border-subtle overflow-hidden"
          >
            <form
              onSubmit={handleSearchSubmit}
              className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3 sm:px-6"
            >
              <Search className="h-4 w-4 shrink-0 text-accent" />
              <input
                ref={searchInputRef}
                id="nav-search-desktop"
                name="search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search concerts, tech expos, festivals, cities..."
                className="w-full bg-transparent text-sm text-main placeholder:text-muted focus:outline-none"
              />
              <button
                type="submit"
                className="btn-neon-gradient shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold cursor-pointer"
              >
                Search
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22 }}
            className="glass-nav border-b border-glow px-4 py-5 lg:hidden"
          >
            <form
              onSubmit={handleSearchSubmit}
              className="mb-4 flex items-center gap-2 rounded-xl border border-subtle bg-surface px-3 py-2"
            >
              <Search className="h-4 w-4 text-accent" />
              <input
                id="nav-search-mobile"
                name="search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search events..."
                className="w-full bg-transparent text-sm text-main placeholder:text-muted focus:outline-none"
              />
            </form>

            <nav className="flex flex-col gap-1">
              {[
                { label: 'Home', to: '/' },
                { label: 'Explore Events', to: '/events' },
                { label: 'My Bookings', to: '/my-bookings' },
                { label: 'Admin Dashboard', to: '/admin' },
                { label: 'QR Verification', to: '/admin/verify' },
                { label: 'About', to: '/about' },
                { label: 'Contact', to: '/contact' },
              ].map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-accent-soft text-accent'
                        : 'text-secondary hover:bg-surface hover:text-main'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>

            <div className="mt-4 flex items-center gap-3 border-t border-subtle pt-4">
              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setMobileOpen(false);
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-full border border-red-500/40 py-2.5 text-sm font-medium text-red-400"
                >
                  <User className="h-4 w-4" /> Logout ({user?.name})
                </button>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 rounded-full border border-subtle py-2.5 text-center text-sm font-medium text-main"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="btn-neon-gradient flex-1 rounded-full py-2.5 text-center text-sm font-semibold"
                  >
                    Sign Up
                  </Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
