import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, Heart, MapPin, ArrowUpRight } from 'lucide-react';
import { staggerItem } from '../animations/variants';

export function EventCard({ event }) {
  const [liked, setLiked] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, hovering: false });
  const cardRef = useRef(null);

  const handleMouseMove = (e) => {
    if (!cardRef.current || window.innerWidth < 768) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 7,
      ry: (px - 0.5) * 9,
      gx: px * 100,
      gy: py * 100,
      hovering: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, hovering: false });
  };

  return (
    <motion.article
      ref={cardRef}
      variants={staggerItem}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: tilt.hovering
          ? `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateY(-6px)`
          : 'perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)',
        transition: tilt.hovering ? 'transform 0.08s ease-out' : 'transform 0.45s cubic-bezier(0.22,1,0.36,1)',
      }}
      className="group card-neon event-card-shine relative flex flex-col overflow-hidden rounded-2xl will-change-transform"
    >
      {/* Cursor-reactive neon spotlight overlay */}
      <div
        aria-hidden="true"
        style={{
          opacity: tilt.hovering ? 1 : 0,
          background: `radial-gradient(280px circle at ${tilt.gx}% ${tilt.gy}%, rgba(0,212,255,0.16), rgba(168,85,247,0.1) 45%, transparent 72%)`,
        }}
        className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
      />

      <Link
        to={`/events/${event.id}`}
        className="relative block aspect-[16/10] w-full overflow-hidden bg-[#050814]"
      >
        <img
          src={event.image}
          alt={event.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-108"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050814] via-[#050814]/25 to-[#3B82F6]/15" />

        <div className="absolute top-3 left-3 flex items-center gap-2">
          <span className="rounded-full border border-[#00D4FF]/50 bg-[#050814]/80 px-3 py-1 text-[11px] font-semibold tracking-wider text-[#00D4FF] uppercase backdrop-blur-md transition-colors group-hover:border-[#A855F7] group-hover:bg-[#A855F7] group-hover:text-white">
            {event.badge || event.category}
          </span>
        </div>

        <button
          type="button"
          aria-label={liked ? 'Remove from favorites' : 'Add to favorites'}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setLiked((prev) => !prev);
          }}
          className="absolute top-3 right-3 z-20 flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-[#050814]/75 text-white backdrop-blur-md transition-all hover:border-[#A855F7] hover:text-[#A855F7] cursor-pointer"
        >
          <Heart className={`h-4 w-4 ${liked ? 'fill-[#A855F7] text-[#A855F7]' : ''}`} />
        </button>
      </Link>

      <div className="relative z-10 flex flex-1 flex-col justify-between p-5">
        <Link to={`/events/${event.id}`} className="block">
          <h3 className="font-heading text-lg font-bold text-main transition-colors group-hover:text-accent">
            {event.title}
          </h3>

          <div className="mt-2.5 space-y-1.5 text-xs text-secondary">
            <div className="flex items-center gap-2">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-accent" />
              <span>
                {event.date} • {event.time}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-accent-strong" />
              <span className="truncate">{event.location}</span>
            </div>
          </div>
        </Link>

        <div className="mt-5 flex items-center justify-between border-t border-subtle pt-4">
          <div>
            <span className="block text-[10px] uppercase tracking-wider text-muted">
              Starting from
            </span>
            <span className="font-heading text-xl font-bold text-neon-gradient">
              ₹{event.price.toLocaleString('en-IN')}
            </span>
          </div>

          <Link
            to={`/events/${event.id}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-glow bg-accent-soft px-4 py-2 text-xs font-semibold text-main transition-all duration-300 hover:btn-neon-gradient hover:border-transparent"
          >
            <span>Book</span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
