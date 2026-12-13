import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, Instagram, Twitter, Youtube, Linkedin } from 'lucide-react';

export function Footer() {
  return (
    <footer className="relative border-t border-subtle bg-secondary text-secondary">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#00D4FF]/60 via-[#A855F7]/60 to-transparent" />
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="inline-flex items-center">
              <img
                src="/images/engloray-logo.png"
                alt="ENGLORAY"
                className="h-10 w-auto object-contain drop-shadow-[0_0_10px_rgba(0,212,255,0.55)]"
              />
            </Link>
            <p className="text-sm leading-relaxed text-secondary">
              Where Extraordinary Happens. Discover concerts, tech summits,
              festivals, and live experiences with instant QR ticketing.
            </p>
            <div className="flex items-center gap-3 pt-1">
              {[Instagram, Twitter, Youtube, Linkedin].map((Icon, idx) => (
                <a
                  key={idx}
                  href="#social"
                  onClick={(e) => e.preventDefault()}
                  aria-label="Social link"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-subtle bg-surface text-secondary transition-all hover:border-[#00D4FF] hover:text-accent"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Explore */}
          <div>
            <h4 className="font-heading text-sm font-semibold uppercase tracking-wider text-main">
              Explore
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[
                { label: 'Home', to: '/' },
                { label: 'All Events', to: '/events' },
                { label: 'My Bookings', to: '/my-bookings' },
                { label: 'About ENGLORAY', to: '/about' },
                { label: 'Contact Support', to: '/contact' },
              ].map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="transition-colors hover:text-accent"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Platform */}
          <div>
            <h4 className="font-heading text-sm font-semibold uppercase tracking-wider text-main">
              Platform
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[
                { label: 'Concerts & Music', to: '/events?category=Concerts' },
                { label: 'Tech Summits', to: '/events?category=Tech' },
                { label: 'Cultural Festivals', to: '/events?category=Festivals' },
                { label: 'Admin Dashboard', to: '/admin' },
                { label: 'QR Ticket Verification', to: '/admin/verify' },
              ].map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="transition-colors hover:text-accent"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-heading text-sm font-semibold uppercase tracking-wider text-main">
              Contact
            </h4>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <div className="space-y-0.5">
                  <p>+91 6381759909</p>
                  <p>+91 6369945920</p>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-accent-strong" />
                <span>engloray@gmail.com</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <span>Madurai, Tamil Nadu</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-subtle pt-6 text-xs text-muted sm:flex-row">
          <p>© {new Date().getFullYear()} ENGLORAY Tech Group. All rights reserved.</p>
          <p>Built with React, Tailwind CSS, Framer Motion &amp; Three.js</p>
        </div>
      </div>
    </footer>
  );
}
