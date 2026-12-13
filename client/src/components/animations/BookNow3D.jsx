import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

const EXTRUDE_LAYERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

const PARTICLES = [
  { top: '12%', left: '14%', size: 4, color: '#00D4FF', dur: '3.8s', delay: '0s' },
  { top: '20%', left: '84%', size: 3.5, color: '#A855F7', dur: '4.4s', delay: '0.6s' },
  { top: '78%', left: '18%', size: 3, color: '#A855F7', dur: '4.1s', delay: '1.1s' },
  { top: '82%', left: '78%', size: 4.5, color: '#00D4FF', dur: '3.6s', delay: '0.3s' },
  { top: '44%', left: '6%', size: 3, color: '#00D4FF', dur: '5.0s', delay: '1.4s' },
  { top: '52%', left: '94%', size: 3.5, color: '#A855F7', dur: '4.6s', delay: '0.9s' },
  { top: '8%', left: '54%', size: 2.5, color: '#E0F2FE', dur: '3.9s', delay: '0.5s' },
  { top: '88%', left: '46%', size: 3, color: '#E0F2FE', dur: '4.2s', delay: '1.7s' },
  { top: '30%', left: '28%', size: 2.5, color: '#00D4FF', dur: '4.8s', delay: '0.2s' },
  { top: '70%', left: '66%', size: 2.5, color: '#C084FC', dur: '3.7s', delay: '1.3s' },
];

// Deterministic radial burst vectors for landing impact particles
const BURST_PARTICLES = Array.from({ length: 16 }, (_, i) => {
  const angle = (i / 16) * Math.PI * 2 + (i % 2 === 0 ? 0.08 : -0.06);
  const dist = i % 3 === 0 ? 118 : i % 2 === 0 ? 92 : 74;
  return {
    id: i,
    x: Math.cos(angle) * dist,
    y: Math.sin(angle) * dist * 0.72,
    size: i % 3 === 0 ? 6 : 4,
    color: i % 3 === 0 ? '#E0F2FE' : i % 2 === 0 ? '#00D4FF' : '#A855F7',
  };
});

export function BookNow3D({ compact = false }) {
  const stageRef = useRef(null);
  const dropRef = useRef(null);
  const wordRef = useRef(null);
  const ring1Ref = useRef(null);
  const ring2Ref = useRef(null);
  const pulseCyanRef = useRef(null);
  const pulseVioletRef = useRef(null);
  const burstRefs = useRef([]);
  const hasPlayedRef = useRef(false);

  const [hovered, setHovered] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [landed, setLanded] = useState(false);

  const physics = useRef({
    active: false,
    landed: false,
    lastX: 0,
    lastTime: 0,
    rotY: -10,
    rotX: 6,
    velY: 0,
    ring1Angle: 0,
    ring2Angle: 0,
  });

  // Dramatic one-time GSAP drop-down physics animation with spring bounce,
  // neon energy pulse, materializing orbital rings, and particle burst.
  useEffect(() => {
    if (hasPlayedRef.current) return undefined;
    hasPlayedRef.current = true;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dropEl = dropRef.current;
    const ring1El = ring1Ref.current;
    const ring2El = ring2Ref.current;
    const pulseCyanEl = pulseCyanRef.current;
    const pulseVioletEl = pulseVioletRef.current;
    const burstEls = burstRefs.current.filter(Boolean);

    if (!dropEl) return undefined;

    if (prefersReduced) {
      gsap.set(dropEl, { y: 0, opacity: 1, scale: 1, rotateX: 0, rotateY: 0, rotateZ: 0 });
      if (ring1El) gsap.set(ring1El, { scale: 1, opacity: 1 });
      if (ring2El) gsap.set(ring2El, { scale: 1, opacity: 1 });
      physics.current.landed = true;
      setLanded(true);
      return undefined;
    }

    const ctx = gsap.context(() => {
      // 1. Start hidden above the featured event showcase
      gsap.set(dropEl, {
        y: -420,
        opacity: 0,
        scale: 0.72,
        rotateX: -42,
        rotateY: 22,
        rotateZ: -12,
        filter: 'blur(6px)',
      });
      if (ring1El) gsap.set(ring1El, { scale: 0.2, opacity: 0 });
      if (ring2El) gsap.set(ring2El, { scale: 0.2, opacity: 0 });
      if (pulseCyanEl) gsap.set(pulseCyanEl, { scale: 0.25, opacity: 0 });
      if (pulseVioletEl) gsap.set(pulseVioletEl, { scale: 0.18, opacity: 0 });
      if (burstEls.length) {
        gsap.set(burstEls, { x: 0, y: 0, scale: 0, opacity: 0 });
      }

      const tl = gsap.timeline({ delay: 0.18 });

      // 2. Fast gravity drop with subtle 3D rotation & motion blur fade-out
      tl.to(dropEl, {
        y: 0,
        opacity: 1,
        scale: 1.06,
        rotateX: 12,
        rotateY: -6,
        rotateZ: 2,
        filter: 'blur(0px)',
        duration: 0.56,
        ease: 'power4.in',
      })
        // 3. Landing impact neon energy pulse (cyan + violet shockwaves)
        .addLabel('impact')
        .to(
          pulseCyanEl,
          {
            scale: 2.55,
            opacity: 0,
            duration: 0.72,
            ease: 'power3.out',
            startAt: { scale: 0.25, opacity: 0.92 },
          },
          'impact'
        )
        .to(
          pulseVioletEl,
          {
            scale: 2.1,
            opacity: 0,
            duration: 0.85,
            ease: 'power2.out',
            startAt: { scale: 0.18, opacity: 0.85 },
          },
          'impact+=0.05'
        )
        // 4. Radial particle burst on landing
        .to(
          burstEls,
          {
            x: (i) => BURST_PARTICLES[i]?.x ?? 0,
            y: (i) => BURST_PARTICLES[i]?.y ?? 0,
            scale: 0,
            opacity: 0,
            duration: 0.78,
            ease: 'power3.out',
            stagger: { amount: 0.06, from: 'random' },
            startAt: { x: 0, y: 0, scale: 1.25, opacity: 1 },
          },
          'impact'
        )
        // 5. Realistic spring bounce & squash-stretch settle for BOOK NOW
        .to(
          dropEl,
          {
            y: -26,
            scale: 0.96,
            rotateX: -6,
            rotateY: 5,
            rotateZ: -3,
            duration: 0.2,
            ease: 'power2.out',
          },
          'impact'
        )
        .to(dropEl, {
          y: 0,
          scale: 1,
          rotateX: 0,
          rotateY: 0,
          rotateZ: 0,
          duration: 0.72,
          ease: 'elastic.out(1.05, 0.42)',
        })
        // 6. Materialize both glowing elliptical rings around BOOK NOW
        .to(
          ring1El,
          {
            scale: 1,
            opacity: 1,
            duration: 0.58,
            ease: 'back.out(1.7)',
          },
          'impact+=0.04'
        )
        .to(
          ring2El,
          {
            scale: 1,
            opacity: 1,
            duration: 0.64,
            ease: 'back.out(1.6)',
          },
          'impact+=0.1'
        )
        .call(() => {
          physics.current.landed = true;
          setLanded(true);
        });
    }, stageRef);

    return () => {
      ctx.revert();
      if (!physics.current.landed) {
        hasPlayedRef.current = false;
      }
    };
  }, []);

  // Continuous gentle floating, breathing glow, opposite-spinning orbital rings,
  // and drag momentum physics.
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = null;
    let prev = performance.now();

    const loop = (now) => {
      const dt = Math.min((now - prev) / 16.67, 3);
      prev = now;
      const p = physics.current;
      const t = now * 0.001;

      if (!p.active) {
        if (Math.abs(p.velY) > 0.03) {
          p.rotY += p.velY * dt;
          p.velY *= Math.pow(0.955, dt);
        } else if (!prefersReduced && p.landed) {
          // Gentle continuous floating sway when idle after landing
          p.rotY += Math.sin(t * 0.65) * 0.09 * dt;
        }
      }

      const floatY = prefersReduced || !p.landed ? 0 : Math.sin(t * 1.45) * 8;
      const floatX = prefersReduced ? 4 : 6 + Math.cos(t * 0.9) * 3.5;

      // Spin the two neon elliptical rings in opposite directions (accelerated by drag momentum!)
      const spinBoost = Math.min(Math.abs(p.velY) * 0.18, 5.2);
      if (!prefersReduced) {
        p.ring1Angle += (0.58 + spinBoost) * dt;
        p.ring2Angle -= (0.44 + spinBoost * 0.88) * dt;
      }

      if (wordRef.current) {
        wordRef.current.style.transform = `translate3d(0, ${floatY}px, 0) rotateX(${floatX}deg) rotateY(${p.rotY}deg) rotateZ(-4deg)`;
      }
      if (ring1Ref.current) {
        ring1Ref.current.style.transform = `rotateX(72deg) rotateY(-14deg) rotateZ(${p.ring1Angle}deg)`;
      }
      if (ring2Ref.current) {
        ring2Ref.current.style.transform = `rotateX(68deg) rotateY(16deg) rotateZ(${p.ring2Angle}deg)`;
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handlePointerDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    physics.current.active = true;
    physics.current.lastX = e.clientX;
    physics.current.lastTime = performance.now();
    physics.current.velY = 0;
    setDragging(true);
  };

  const handlePointerMove = (e) => {
    const p = physics.current;
    if (!p.active) return;

    const now = performance.now();
    const dx = e.clientX - p.lastX;
    const dt = Math.max(now - p.lastTime, 8);
    p.lastX = e.clientX;
    p.lastTime = now;

    p.rotY += dx * 0.55;
    // Faster dragging produces faster orbital ring rotation with smooth momentum
    p.velY = Math.max(-32, Math.min(32, (dx / dt) * 15));
  };

  const handlePointerUp = () => {
    physics.current.active = false;
    setDragging(false);
  };

  const renderWord3D = (text, gradientClass, sideColor) => (
    <span
      className="relative inline-block leading-[0.88] select-none"
      style={{ transformStyle: 'preserve-3d' }}
    >
      {/* Stacked 3D metallic extrusion depth layers */}
      {EXTRUDE_LAYERS.map((z) => (
        <span
          key={z}
          aria-hidden="true"
          style={{
            transform: `translateZ(${-z * 2.2}px)`,
            color: z === EXTRUDE_LAYERS.length ? '#020617' : sideColor,
            opacity: z === EXTRUDE_LAYERS.length ? 0.9 : Math.max(0.35, 1 - z * 0.065),
          }}
          className="pointer-events-none absolute inset-0 font-heading font-black italic tracking-[-0.04em]"
        >
          {text}
        </span>
      ))}
      {/* Front chrome neon face */}
      <span
        className={`relative block font-heading font-black italic tracking-[-0.04em] ${gradientClass}`}
        style={{
          transform: 'translateZ(2px)',
          WebkitTextStroke: '1.5px rgba(255,255,255,0.45)',
        }}
      >
        {text}
      </span>
    </span>
  );

  return (
    <div
      ref={stageRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      aria-label="Interactive 3D BOOK NOW typography — drag horizontally to spin orbital rings"
      style={{ perspective: '1100px', touchAction: 'none' }}
      className={`relative flex w-full items-center justify-center overflow-visible select-none ${
        compact
          ? 'h-[145px] sm:h-[175px] lg:h-[195px]'
          : 'h-[190px] sm:h-[240px] lg:h-[280px]'
      } ${dragging ? 'cursor-grabbing' : 'cursor-grab'}`}
    >
      {/* Breathing Ambient Radial Neon Glow */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 rounded-full blur-3xl transition-opacity duration-500 ${
          hovered ? 'opacity-100' : landed ? 'opacity-80' : 'opacity-40'
        }`}
        style={{
          background:
            'radial-gradient(circle, rgba(0,212,255,0.32) 0%, rgba(168,85,247,0.28) 42%, transparent 72%)',
        }}
      />

      {/* Landing Impact Shockwave Pulses (Cyan + Violet) */}
      <div
        ref={pulseCyanRef}
        aria-hidden="true"
        className="pointer-events-none absolute h-28 w-28 rounded-full border-2 border-[#00D4FF] opacity-0 shadow-[0_0_32px_#00D4FF,inset_0_0_24px_#00D4FF]"
      />
      <div
        ref={pulseVioletRef}
        aria-hidden="true"
        className="pointer-events-none absolute h-28 w-28 rounded-full border-2 border-[#A855F7] opacity-0 shadow-[0_0_36px_#A855F7,inset_0_0_24px_#A855F7]"
      />

      {/* Landing Impact Burst Particles */}
      {BURST_PARTICLES.map((bp, i) => (
        <span
          key={bp.id}
          ref={(el) => {
            burstRefs.current[i] = el;
          }}
          aria-hidden="true"
          style={{
            width: bp.size,
            height: bp.size,
            backgroundColor: bp.color,
            boxShadow: `0 0 14px ${bp.color}`,
            opacity: 0,
          }}
          className="pointer-events-none absolute rounded-full"
        />
      ))}

      {/* Subtle Ambient Floating Particles */}
      {PARTICLES.map((pt, i) => (
        <span
          key={i}
          aria-hidden="true"
          style={{
            top: pt.top,
            left: pt.left,
            width: pt.size,
            height: pt.size,
            backgroundColor: pt.color,
            boxShadow: `0 0 12px ${pt.color}`,
            animation: `pulse ${pt.dur} ease-in-out ${pt.delay} infinite`,
          }}
          className={`pointer-events-none absolute rounded-full transition-opacity duration-700 ${
            landed ? 'opacity-80' : 'opacity-0'
          }`}
        />
      ))}

      {/* Rotating Neon Elliptical Ring 1 — Electric Blue */}
      <div
        ref={ring1Ref}
        aria-hidden="true"
        className={`pointer-events-none absolute rounded-full opacity-0 ${
          compact
            ? 'h-[165px] w-[165px] sm:h-[205px] sm:w-[205px] lg:h-[235px] lg:w-[235px]'
            : 'h-[210px] w-[210px] sm:h-[275px] sm:w-[275px] lg:h-[330px] lg:w-[330px]'
        }`}
        style={{
          border: '2.5px solid rgba(0, 212, 255, 0.88)',
          boxShadow: hovered
            ? '0 0 36px rgba(0,212,255,0.95), inset 0 0 26px rgba(0,212,255,0.5)'
            : '0 0 22px rgba(0,212,255,0.7), inset 0 0 14px rgba(0,212,255,0.32)',
          transformStyle: 'preserve-3d',
        }}
      >
        <span className="absolute -top-1.5 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rounded-full bg-white shadow-[0_0_18px_#00D4FF,0_0_30px_#00D4FF]" />
        <span className="absolute -bottom-1 right-1/4 h-2 w-2 rounded-full bg-[#00D4FF] shadow-[0_0_12px_#00D4FF]" />
      </div>

      {/* Rotating Neon Elliptical Ring 2 — Vivid Purple */}
      <div
        ref={ring2Ref}
        aria-hidden="true"
        className={`pointer-events-none absolute rounded-full opacity-0 ${
          compact
            ? 'h-[140px] w-[140px] sm:h-[178px] sm:w-[178px] lg:h-[205px] lg:w-[205px]'
            : 'h-[180px] w-[180px] sm:h-[240px] sm:w-[240px] lg:h-[285px] lg:w-[285px]'
        }`}
        style={{
          border: '2px solid rgba(168, 85, 247, 0.92)',
          boxShadow: hovered
            ? '0 0 36px rgba(168,85,247,0.96), inset 0 0 24px rgba(168,85,247,0.48)'
            : '0 0 20px rgba(168,85,247,0.72), inset 0 0 12px rgba(168,85,247,0.3)',
          transformStyle: 'preserve-3d',
        }}
      >
        <span className="absolute top-1/2 -right-1.5 h-3.5 w-3.5 -translate-y-1/2 rounded-full bg-white shadow-[0_0_18px_#A855F7,0_0_30px_#A855F7]" />
        <span className="absolute -top-1 left-1/3 h-2 w-2 rounded-full bg-[#C084FC] shadow-[0_0_12px_#A855F7]" />
      </div>

      {/* GSAP Drop-Down Physics Container */}
      <div
        ref={dropRef}
        style={{
          transformStyle: 'preserve-3d',
          willChange: 'transform, opacity, filter',
        }}
        className="relative z-10"
      >
        {/* Balanced Metallic 3D BOOK NOW Typography with Hover Enlarge + Intensified Glow */}
        <div
          ref={wordRef}
          style={{
            transformStyle: 'preserve-3d',
            scale: hovered ? '1.07' : '1',
            filter: hovered
              ? 'drop-shadow(0 0 30px rgba(0,212,255,0.88)) drop-shadow(0 0 40px rgba(168,85,247,0.78))'
              : 'drop-shadow(0 0 18px rgba(0,212,255,0.55)) drop-shadow(0 0 26px rgba(168,85,247,0.48))',
            transition: 'filter 0.3s ease, scale 0.3s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className={`flex flex-col items-center text-center ${
            compact
              ? 'text-[2.45rem] sm:text-[3.1rem] lg:text-[3.55rem]'
              : 'text-[2.85rem] sm:text-[3.7rem] lg:text-[4.4rem] xl:text-[4.9rem]'
          }`}
        >
          {renderWord3D(
            'BOOK',
            'bg-gradient-to-b from-[#E0F2FE] via-[#00D4FF] to-[#1D4ED8] bg-[length:200%_auto] bg-clip-text text-transparent',
            '#0C4A6E'
          )}
          <div className="-mt-1.5 pl-4 sm:-mt-2 sm:pl-6">
            {renderWord3D(
              'NOW',
              'bg-gradient-to-b from-[#F5D0FE] via-[#A855F7] to-[#6D28D9] bg-[length:200%_auto] bg-clip-text text-transparent',
              '#4C1D95'
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
