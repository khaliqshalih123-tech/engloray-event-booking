const SERVICES = [
  'BRANDING & DESIGN',
  'WEB DEVELOPMENT',
  'DIGITAL MARKETING',
  'UI/UX DESIGN',
  'EVENT MANAGEMENT',
  'ENGLORAY TEAM',
];

function MarqueeTrack({ ariaHidden = false }) {
  return (
    <div
      className="flex shrink-0 items-center gap-6 pr-6 sm:gap-8 sm:pr-8 lg:gap-10 lg:pr-10"
      aria-hidden={ariaHidden}
    >
      {SERVICES.map((service) => (
        <div key={service} className="flex shrink-0 items-center gap-6 sm:gap-8 lg:gap-10">
          <span className="whitespace-nowrap font-heading text-[11px] font-semibold uppercase tracking-[0.16em] text-white/90 transition-colors duration-300 hover:text-[#FF8500] sm:text-xs lg:text-sm">
            {service}
          </span>
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#FF8500] shadow-[0_0_8px_rgba(255,133,0,0.65)]"
          />
        </div>
      ))}
    </div>
  );
}

export function ServicesMarquee({ className = '' }) {
  return (
    <section
      aria-label="ENGLORAY Services"
      className={`relative w-full overflow-hidden border-y border-white/10 bg-[#050507] py-2.5 sm:py-3 lg:py-3.5 ${className}`}
    >
      {/* Subtle purple/orange ambient line glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#A855F7]/50 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#FF8500]/45 to-transparent"
      />

      {/* Edge gradient fades */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-[#050507] to-transparent sm:w-24 lg:w-32"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-[#050507] to-transparent sm:w-24 lg:w-32"
      />

      {/* Seamless infinitely looping CSS track */}
      <div className="services-marquee-track flex w-max items-center">
        <MarqueeTrack />
        <MarqueeTrack ariaHidden />
      </div>
    </section>
  );
}
