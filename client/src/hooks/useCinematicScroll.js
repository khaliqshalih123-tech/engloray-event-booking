import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Applies cinematic GSAP ScrollTrigger section & heading reveals globally
 * across every page rendered inside <Layout>, with clean context teardown.
 */
export function useCinematicScroll(scopeRef) {
  useEffect(() => {
    if (typeof window === 'undefined' || !scopeRef?.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      // Masked upward cinematic reveal for section headings
      const headings = gsap.utils.toArray('main section h2');
      headings.forEach((h) => {
        gsap.fromTo(
          h,
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.72,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: h,
              start: 'top 88%',
              once: true,
            },
          }
        );
      });

      // Subtle scale + lift reveal for major content sections (skip hero section 0)
      const sections = gsap.utils.toArray('main section');
      sections.slice(1).forEach((sec) => {
        gsap.fromTo(
          sec,
          { y: 22, opacity: 0.92 },
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: sec,
              start: 'top 90%',
              once: true,
            },
          }
        );
      });
    }, scopeRef);

    return () => ctx.revert();
  }, [scopeRef]);
}
