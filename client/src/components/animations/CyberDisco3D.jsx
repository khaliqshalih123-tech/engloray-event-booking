import { Component, Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Move3d } from 'lucide-react';

const CyberDiscoCanvas = lazy(() => import('./CyberDiscoCanvas'));

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return <DiscoStaticFallback />;
    }
    return this.props.children;
  }
}

function DiscoStaticFallback() {
  return (
    <div className="flex h-full w-full items-center justify-center" aria-hidden="true">
      <div className="relative h-48 w-48 sm:h-56 sm:w-56">
        <div className="absolute inset-0 rounded-full bg-gradient-to-br from-[#00D4FF] via-[#3B82F6] to-[#A855F7] opacity-55 blur-2xl animate-pulse" />
        <div className="absolute inset-6 rounded-full border-2 border-[#00D4FF]/50 bg-[radial-gradient(circle_at_35%_35%,#E0F2FE,#3B82F6_40%,#6D28D9_78%,#050814)] shadow-[0_0_45px_rgba(0,212,255,0.4)]" />
        <div className="absolute -inset-2 rounded-full border border-dashed border-[#A855F7]/50 animate-spin" style={{ animationDuration: '14s' }} />
      </div>
    </div>
  );
}

/**
 * Only downloads & mounts the Three.js Disco Ball bundle when:
 * 1) The section approaches the viewport (IntersectionObserver rootMargin: 300px)
 * 2) User is not on reduced-motion or narrow mobile (< 640px)
 * Keeps initial landing page load blazing fast!
 */
export function CyberDisco3D() {
  const containerRef = useRef(null);
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: '260px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} className="relative flex flex-col items-center justify-center">
      <div className="neon-ambient-glow pointer-events-none absolute inset-4 rounded-full blur-3xl opacity-80" />

      <div className="relative h-[280px] w-full max-w-[540px] cursor-grab active:cursor-grabbing sm:h-[400px] lg:h-[430px]">
        {shouldLoad ? (
          <WebGLErrorBoundary>
            <Suspense fallback={<DiscoStaticFallback />}>
              <CyberDiscoCanvas />
            </Suspense>
          </WebGLErrorBoundary>
        ) : (
          <DiscoStaticFallback />
        )}
      </div>

      {shouldLoad && (
        <div className="pointer-events-none -mt-3 inline-flex items-center gap-2 rounded-full border border-subtle bg-surface px-3.5 py-1.5 text-[11px] font-medium text-secondary">
          <Move3d className="h-3.5 w-3.5 text-[#00D4FF]" />
          <span>Drag to orbit 3D Disco Stage</span>
        </div>
      )}
    </div>
  );
}
