import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Crown, Sparkles } from 'lucide-react';

const BARCODE_WIDTHS = [2, 1, 2.5, 1, 1.5, 1, 1, 2, 2.5, 1, 1.5, 2, 1, 2.5, 1, 1, 2, 1, 2, 1.5];

// Deterministic radial digital pixel burst for the electric energy reveal
const DIGITAL_PARTICLES = Array.from({ length: 12 }, (_, i) => {
  const angle = (i / 12) * Math.PI * 2 + (i % 2 === 0 ? 0.14 : -0.1);
  const dist = i % 3 === 0 ? 96 : i % 2 === 0 ? 78 : 64;
  return {
    id: i,
    x: Math.cos(angle) * dist,
    y: Math.sin(angle) * dist * 0.85,
    size: i % 3 === 0 ? 5 : 3.5,
    color: i % 3 === 0 ? '#E0F2FE' : i % 2 === 0 ? '#00D4FF' : '#A855F7',
  };
});

export function VipMemberPass({ prefersReducedMotion = false }) {
  const cardRef = useRef(null);
  const [phase, setPhase] = useState(prefersReducedMotion ? 'ready' : 'seed'); // seed -> burst -> ready
  const [glitchTick, setGlitchTick] = useState(0); // bumps to fire brief RGB/scanline glitch
  const [isGlitching, setIsGlitching] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 35, hovered: false });

  // One-time Cyber VIP Hologram reveal timeline
  useEffect(() => {
    if (prefersReducedMotion) {
      setPhase('ready');
      return undefined;
    }

    const triggerGlitch = () => {
      setGlitchTick((n) => n + 1);
      setIsGlitching(true);
      return setTimeout(() => setIsGlitching(false), 320);
    };

    let subTimer;
    const t1 = setTimeout(() => {
      setPhase('burst');
      subTimer = triggerGlitch();
    }, 320);

    const t2 = setTimeout(() => {
      setPhase('ready');
    }, 1050);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      if (subTimer) clearTimeout(subTimer);
    };
  }, [prefersReducedMotion]);

  // Occasional brief digital signal glitch blip (~every 5.8s, controlled & never constantly shaking)
  useEffect(() => {
    if (prefersReducedMotion || phase !== 'ready') return undefined;
    let endTimer;
    const interval = setInterval(() => {
      setGlitchTick((n) => n + 1);
      setIsGlitching(true);
      endTimer = setTimeout(() => setIsGlitching(false), 260);
    }, 5800);

    return () => {
      clearInterval(interval);
      if (endTimer) clearTimeout(endTimer);
    };
  }, [prefersReducedMotion, phase]);

  const handleMouseEnter = () => {
    setTilt((prev) => ({ ...prev, hovered: true }));
    if (!prefersReducedMotion) {
      setGlitchTick((n) => n + 1);
      setIsGlitching(true);
      setTimeout(() => setIsGlitching(false), 240);
    }
  };

  const handleMove = (e) => {
    if (prefersReducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 20,
      ry: (px - 0.5) * 24,
      gx: px * 100,
      gy: py * 100,
      hovered: true,
    });
  };

  const handleLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 35, hovered: false });
  };

  const innerDelay = prefersReducedMotion ? 0 : 0.72;

  return (
    <div className="relative select-none" style={{ perspective: '1000px' }}>
      {/* Stage 1: Tiny cyan-purple digital glitch seed before activation */}
      {!prefersReducedMotion && phase === 'seed' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
        >
          <motion.div
            animate={{
              scaleX: [0.6, 1.4, 0.8, 1.2],
              opacity: [0.3, 0.95, 0.5, 1],
            }}
            transition={{ duration: 0.3, repeat: Infinity }}
            className="h-1.5 w-16 rounded-full bg-gradient-to-r from-[#00D4FF] via-white to-[#A855F7] shadow-[0_0_20px_#00D4FF,0_0_26px_#A855F7]"
          />
          <motion.div
            animate={{ x: [-4, 5, -3, 2], opacity: [0.4, 0.9, 0.3, 0.8] }}
            transition={{ duration: 0.24, repeat: Infinity }}
            className="mt-1 h-[2px] w-10 bg-[#00D4FF] shadow-[0_0_12px_#00D4FF]"
          />
        </div>
      )}

      {/* Stage 2: Electric Energy Burst Shockwave + Radial Digital Particles */}
      {!prefersReducedMotion && (
        <>
          <motion.div
            aria-hidden="true"
            initial={{ scale: 0.12, opacity: 0 }}
            animate={
              phase === 'seed'
                ? { scale: 0.12, opacity: 0 }
                : { scale: [0.12, 1.45, 2.0], opacity: [0, 0.9, 0] }
            }
            transition={{ duration: 0.68, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute left-1/2 top-1/2 -z-20 h-36 w-36 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#00D4FF] shadow-[0_0_34px_#00D4FF,inset_0_0_22px_#00D4FF]"
          />
          <motion.div
            aria-hidden="true"
            initial={{ scale: 0.1, opacity: 0 }}
            animate={
              phase === 'seed'
                ? { scale: 0.1, opacity: 0 }
                : { scale: [0.1, 1.25, 1.75], opacity: [0, 0.85, 0] }
            }
            transition={{ duration: 0.78, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute left-1/2 top-1/2 -z-20 h-36 w-36 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#A855F7] shadow-[0_0_34px_#A855F7]"
          />

          {/* Digital square pixel burst */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 z-30 h-0 w-0"
          >
            {DIGITAL_PARTICLES.map((p) => (
              <motion.span
                key={p.id}
                initial={{ x: 0, y: 0, scale: 0, opacity: 0 }}
                animate={
                  phase === 'seed'
                    ? { x: 0, y: 0, scale: 0, opacity: 0 }
                    : {
                        x: [0, p.x],
                        y: [0, p.y],
                        scale: [1.3, 0],
                        opacity: [1, 0],
                        rotate: [0, 90],
                      }
                }
                transition={{
                  duration: 0.62,
                  delay: (p.id % 3) * 0.03,
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={{
                  width: p.size,
                  height: p.size,
                  backgroundColor: p.color,
                  boxShadow: `0 0 10px ${p.color}`,
                }}
                className="absolute -left-[2px] -top-[2px] rounded-[1px]"
              />
            ))}
          </div>
        </>
      )}

      {/* Ambient electric cyan-violet backdrop glow */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-3 -z-30 rounded-3xl bg-[radial-gradient(circle,rgba(0,212,255,0.26)_0%,rgba(168,85,247,0.24)_48%,transparent_76%)] blur-xl transition-opacity duration-300 ${
          tilt.hovered ? 'opacity-100' : 'opacity-70'
        }`}
      />

      {/* Stage 3: Materialize with Fast 3D Rotation, Slight Overshoot & Magnetic Snap */}
      <motion.div
        initial={
          prefersReducedMotion
            ? false
            : {
                opacity: 0,
                scale: 0.3,
                rotateY: -200,
                rotateX: 28,
                rotateZ: -16,
                x: -22,
              }
        }
        animate={
          prefersReducedMotion
            ? { opacity: 1, scale: 1 }
            : phase === 'seed'
            ? { opacity: 0, scale: 0.3, rotateY: -200, rotateX: 28, rotateZ: -16, x: -22 }
            : {
                opacity: [0, 1, 1, 1],
                scale: [0.3, 1.12, 0.97, 1],
                rotateY: [-200, 18, -5, 0],
                rotateX: [28, -8, 2, 0],
                rotateZ: [-16, 9, 3, 4.5],
                x: [-22, 4, -1, 0],
              }
        }
        transition={{
          duration: 0.68,
          times: [0, 0.56, 0.8, 1],
          ease: [0.22, 1, 0.36, 1],
        }}
        style={{ transformStyle: 'preserve-3d' }}
        className="relative"
      >
        {/* Subtle alive float once snapped into place */}
        <motion.div
          animate={
            prefersReducedMotion || phase !== 'ready'
              ? undefined
              : {
                  y: [0, -5, 0],
                }
          }
          transition={{
            duration: 4.8,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="relative"
        >
          {/* Minimal Lanyard Strap + Clip */}
          <div
            aria-hidden="true"
            className="pointer-events-none mx-auto -mb-1.5 flex flex-col items-center"
          >
            <div className="h-6 w-3 rounded-t-sm border-x border-t border-[#A855F7]/70 bg-gradient-to-b from-[#171324] via-[#2A1D42] to-[#12101B] shadow-[0_0_10px_rgba(168,85,247,0.35)]" />
            <div className="h-2.5 w-4.5 rounded-[4px] border border-[#00D4FF]/70 bg-gradient-to-b from-[#E0F2FE] via-[#7DD3FC] to-[#3B82F6] shadow-[0_0_10px_rgba(0,212,255,0.45)]" />
          </div>

          {/* RGB Split Chromatic Echo Layers (visible only during brief glitch bursts) */}
          {!prefersReducedMotion && isGlitching && (
            <>
              <div
                key={`cyan-${glitchTick}`}
                aria-hidden="true"
                className="cyber-rgb-echo-cyan pointer-events-none absolute inset-x-0 top-[28px] bottom-0 rounded-xl border border-[#00D4FF]/90 bg-[#00D4FF]/15 mix-blend-screen"
              />
              <div
                key={`violet-${glitchTick}`}
                aria-hidden="true"
                className="cyber-rgb-echo-violet pointer-events-none absolute inset-x-0 top-[28px] bottom-0 rounded-xl border border-[#A855F7]/90 bg-[#A855F7]/15 mix-blend-screen"
              />
            </>
          )}

          {/* Compact Cyber Hologram VIP Pass */}
          <div
            ref={cardRef}
            onMouseEnter={handleMouseEnter}
            onMouseMove={handleMove}
            onMouseLeave={handleLeave}
            style={{
              transform: prefersReducedMotion
                ? 'none'
                : `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(${tilt.hovered ? 1.06 : 1})`,
              transformStyle: 'preserve-3d',
              boxShadow: tilt.hovered
                ? '0 14px 34px rgba(0,0,0,0.65), 0 0 34px rgba(0,212,255,0.65), 0 0 32px rgba(168,85,247,0.6), inset 0 1px 0 rgba(255,255,255,0.55)'
                : undefined,
            }}
            className={`relative h-[156px] w-[112px] overflow-hidden rounded-xl border bg-gradient-to-br from-[#060916]/94 via-[#0E1127]/90 to-[#1C0E36]/94 p-2.5 backdrop-blur-xl transition-all duration-200 ease-out sm:h-[172px] sm:w-[124px] sm:p-3 ${
              tilt.hovered
                ? 'border-[#00D4FF]'
                : 'cyber-edge-alive border-[#00D4FF]/65'
            } ${!prefersReducedMotion && isGlitching ? 'cyber-glitch-pulse' : ''}`}
          >
            {/* Subtle holographic micro-grid surface */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(0deg,rgba(0,212,255,0.045)_0px,rgba(0,212,255,0.045)_1px,transparent_1px,transparent_4px)]"
            />

            {/* Neon inner corner hairline */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-[4px] rounded-[9px] border transition-colors duration-200 ${
                tilt.hovered ? 'border-[#C084FC]/70' : 'border-[#A855F7]/38'
              }`}
            />

            {/* Horizontal Scanline Sweep during reveal & glitch blips */}
            {!prefersReducedMotion && isGlitching && (
              <div
                key={`scan-${glitchTick}`}
                aria-hidden="true"
                className="cyber-scanline-bar pointer-events-none absolute inset-x-0 top-0 z-20 h-7 bg-gradient-to-b from-transparent via-[#00D4FF]/45 to-transparent"
              />
            )}

            {/* Mouse-responsive holographic glare */}
            {!prefersReducedMotion && (
              <div
                aria-hidden="true"
                style={{
                  background: `radial-gradient(110px circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.36), rgba(0,212,255,0.22) 38%, rgba(168,85,247,0.18) 62%, transparent 80%)`,
                  opacity: tilt.hovered ? 0.96 : 0.32,
                }}
                className="pointer-events-none absolute inset-0 transition-opacity duration-200"
              />
            )}

            {/* Holographic Light Sweep across VIP text & barcode */}
            <div
              aria-hidden="true"
              className="vip-gold-metallic-shine pointer-events-none absolute inset-y-0 -left-1/2 z-10 w-[55%] bg-gradient-to-r from-transparent via-white/38 via-[#00D4FF]/28 to-transparent"
            />

            {/* Pass slot cutout */}
            <div
              aria-hidden="true"
              className="mx-auto mb-1.5 h-1 w-6 rounded-full border border-white/25 bg-black/80"
            />

            {/* Crisp Preserved VIP Card Content */}
            <div className="relative z-10 flex h-[calc(100%-12px)] flex-col items-center justify-between text-center">
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: innerDelay, duration: 0.28 }}
                className="flex items-center gap-0.5"
              >
                <Sparkles className="h-2 w-2 text-[#00D4FF]" />
                <span className="font-heading text-[7.5px] font-bold tracking-[0.2em] text-white/95 sm:text-[8px]">
                  ENGLORAY
                </span>
              </motion.div>

              <div className="my-auto flex flex-col items-center">
                <motion.p
                  initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.88 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: innerDelay + 0.08, duration: 0.32 }}
                  className="bg-gradient-to-b from-[#FFFBEB] via-[#FDE68A] to-[#D4AF37] bg-clip-text font-heading text-[1.75rem] font-black leading-none tracking-tight text-transparent drop-shadow-[0_0_12px_rgba(253,230,138,0.45)] sm:text-[2rem]"
                >
                  VIP
                </motion.p>

                <motion.p
                  initial={prefersReducedMotion ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: innerDelay + 0.14, duration: 0.3 }}
                  className="mt-0.5 text-[7px] font-bold uppercase tracking-[0.26em] text-[#E0F2FE] sm:text-[7.5px]"
                >
                  MEMBER
                </motion.p>

                <motion.div
                  initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: innerDelay + 0.2, duration: 0.3, ease: 'back.out(1.7)' }}
                  className="mx-auto mt-1.5 flex h-5.5 w-5.5 items-center justify-center rounded-full border border-[#FDE68A]/65 bg-[#FDE68A]/12 shadow-[0_0_10px_rgba(253,230,138,0.32)] sm:h-6 sm:w-6"
                >
                  <Crown className="h-2.5 w-2.5 text-[#FDE68A] sm:h-3 sm:w-3" />
                </motion.div>
              </div>

              {/* Scannable Barcode */}
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: innerDelay + 0.26, duration: 0.3 }}
                className="flex w-full items-end justify-center gap-[1.2px] rounded-[5px] border border-[#00D4FF]/50 bg-white/95 px-1.5 py-1 shadow-[0_0_10px_rgba(0,212,255,0.28)]"
              >
                {BARCODE_WIDTHS.map((w, idx) => (
                  <span
                    key={idx}
                    style={{ width: `${w}px` }}
                    className="h-2.5 rounded-[0.5px] bg-[#070A18] sm:h-3"
                  />
                ))}
              </motion.div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
