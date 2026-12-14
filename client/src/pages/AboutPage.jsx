import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Award, Calendar, Eye, MapPin, Rocket, ShieldCheck, Sparkles, Users } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { AnimatedCounter } from '../components/ui/AnimatedCounter';
import { GlowButton } from '../components/buttons/GlowButton';
import { fadeUp, staggerContainer, staggerItem } from '../components/animations/variants';

export default function AboutPage() {
  return (
    <Layout>
      {/* Hero */}
      <section className="on-dark relative overflow-hidden border-b border-subtle pt-32 pb-20">
        <div className="pointer-events-none absolute inset-0">
          <img
            src="/images/event-diwali.jpg"
            alt="About ENGLORAY"
            className="h-full w-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#000000]/85 via-[#000000]/75 to-[var(--bg-main)]" />
        </div>

        <div className="relative z-10 mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#3B82F6]/45 bg-[#0A0F1F]/80 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-[#00D4FF]">
            <Sparkles className="h-3.5 w-3.5 text-[#3B82F6]" />
            <span>Our Story</span>
          </span>
          <h1 className="mt-5 font-heading text-4xl font-bold text-white sm:text-5xl">
            About <span className="text-neon-gradient">ENGLORAY</span>
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#CBD5E1] sm:text-lg">
            Building a better event experience — connecting passionate audiences
            with extraordinary live concerts, technology summits, cultural
            festivals, and championship sports.
          </p>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="card-neon rounded-2xl p-8"
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-glow bg-[#3B82F6]/12 text-[#A855F7]">
              <Rocket className="h-6 w-6" />
            </div>
            <h2 className="font-heading text-2xl font-bold text-main">
              Our Mission
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-secondary">
              To make extraordinary events accessible to everyone through an
              ultra-fast, transparent, and secure digital ticketing platform
              with instant QR verification.
            </p>
          </motion.div>

          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="card-neon rounded-2xl p-8"
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-glow bg-[#3B82F6]/12 text-[#A855F7]">
              <Eye className="h-6 w-6" />
            </div>
            <h2 className="font-heading text-2xl font-bold text-main">
              Our Vision
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-secondary">
              To become the world&apos;s most trusted event discovery and smart
              venue-entry platform — empowering creators, organizers, and fans
              to focus on the moment.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Featured Festival Poster & Stats */}
      <section className="border-y border-subtle bg-secondary py-16">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          {/* Interactive Cyberpunk Event Poster */}
          <motion.div
            whileHover={{ y: -6, scale: 1.015 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="group relative mx-auto w-full max-w-md overflow-hidden rounded-3xl border border-glow bg-[#050814] shadow-[0_0_45px_rgba(168,85,247,0.32),0_0_24px_rgba(0,212,255,0.2)] event-card-shine"
          >
            <div className="relative aspect-[4/5] w-full overflow-hidden">
              <img
                src="/images/event-rock.jpg"
                alt="Concert Music Event Official Poster"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-108"
              />
              {/* Cyberpunk Blue/Purple Color Grading Overlay */}
              <div className="absolute inset-0 bg-gradient-to-tr from-[#050814] via-[#6D28D9]/35 to-[#00D4FF]/25" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#000000] via-[#050814]/55 to-transparent" />

              {/* Top Poster Header */}
              <div className="absolute inset-x-0 top-0 flex items-center justify-between p-6">
                <span className="rounded-full border border-[#00D4FF]/60 bg-[#050814]/80 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#00D4FF] backdrop-blur-md">
                  ENGLORAY LIVE
                </span>
                <span className="rounded-full border border-[#A855F7]/60 bg-[#A855F7]/25 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur-md">
                  Selling Fast
                </span>
              </div>

              {/* Bottom Poster Typography & BOOK NOW CTA */}
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-7">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#00D4FF]">
                  Next Headline Experience
                </p>
                <h3 className="mt-1.5 font-heading text-4xl font-bold leading-none tracking-tight text-white">
                  CONCERT MUSIC <span className="text-neon-gradient">EVENT</span>
                </h3>

                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#CBD5E1]">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-[#00D4FF]" />
                    Dec 20, 2026 • 8:00 PM
                  </span>
                  <span className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-[#A855F7]" />
                    Chennai Arena
                  </span>
                </div>

                <div className="mt-6 flex items-center justify-between gap-4 border-t border-white/15 pt-5">
                  <div>
                    <span className="block text-[10px] uppercase tracking-wider text-[#94A3B8]">
                      Registration
                    </span>
                    <span className="font-heading text-xl font-bold text-neon-gradient sm:text-2xl">
                      Free Entry
                    </span>
                  </div>

                  <Link to="/booking/rock-live-2026">
                    <GlowButton icon={ArrowRight} className="px-5 py-2.5 text-xs sm:text-sm">
                      BOOK NOW
                    </GlowButton>
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>

          <div className="space-y-6">
            <h2 className="font-heading text-3xl font-bold text-main">
              Platform <span className="text-neon-gradient">Impact</span>
            </h2>
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: 'Events Hosted', value: 48, suffix: '+', icon: Award },
                { label: 'Happy Attendees', value: 12.5, decimals: 1, suffix: 'K', icon: Users },
                { label: 'Verified Organizers', value: 32, suffix: '+', icon: ShieldCheck },
                { label: 'On-Time Gate Entry', value: 99.9, decimals: 1, suffix: '%', icon: Rocket },
              ].map((stat) => {
                const Icon = stat.icon;
                return (
                  <div key={stat.label} className="card-neon rounded-2xl p-5">
                    <Icon className="h-5 w-5 text-[#3B82F6]" />
                    <div className="mt-2 font-heading text-2xl font-bold text-[#00D4FF]">
                      <AnimatedCounter
                        value={stat.value}
                        decimals={stat.decimals || 0}
                        suffix={stat.suffix}
                      />
                    </div>
                    <p className="text-xs text-secondary">{stat.label}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <h2 className="text-center font-heading text-3xl font-bold text-main">
          Why Choose <span className="text-neon-gradient">Us</span>
        </h2>
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3"
        >
          {[
            {
              title: 'Free Event Registration',
              desc: 'Reserve seats quickly with zero fees or payment required from discovery to pass.',
            },
            {
              title: 'Cryptographic QR Passes',
              desc: 'Every booking receives a unique, verifiable QR code for instant venue entry.',
            },
            {
              title: 'Real-Time Organizer Tools',
              desc: 'Live seat tracking, booking analytics, and rapid gate scanning dashboards.',
            },
          ].map((item) => (
            <motion.div
              key={item.title}
              variants={staggerItem}
              className="card-neon rounded-2xl p-6"
            >
              <h3 className="font-heading text-lg font-bold text-main">
                {item.title}
              </h3>
              <p className="mt-2 text-sm text-secondary">{item.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </section>
    </Layout>
  );
}
