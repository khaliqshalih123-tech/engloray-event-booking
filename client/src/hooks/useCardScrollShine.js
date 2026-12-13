import { useEffect } from 'react';

/**
 * Triggers a staggered diagonal shine & border blink sweep on `.event-card-shine`
 * cards whenever they enter the viewport — works cleanly with async Supabase data
 * via MutationObserver and uses a low threshold so tall mobile cards always fire.
 */
export function useCardScrollShine() {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const observed = new WeakSet();
    const timers = new Map();

    const triggerShine = (el, delay = 0) => {
      const existing = timers.get(el);
      if (existing) clearTimeout(existing);

      const t = setTimeout(() => {
        el.classList.remove('shine-active');
        void el.offsetWidth;
        el.classList.add('shine-active');
      }, delay);
      timers.set(el, t);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        let stagger = 0;
        for (const entry of entries) {
          const el = entry.target;
          if (entry.isIntersecting) {
            triggerShine(el, Math.min(stagger * 95, 420));
            stagger += 1;
          } else {
            el.classList.remove('shine-active');
          }
        }
      },
      { threshold: 0.1 }
    );

    const registerCards = () => {
      const cards = document.querySelectorAll('.event-card-shine');
      cards.forEach((card) => {
        if (!observed.has(card)) {
          observed.add(card);
          observer.observe(card);
        }
      });
    };

    // Observe initial cards + any cards injected after Supabase fetches resolve
    registerCards();
    const mutationObserver = new MutationObserver(registerCards);
    mutationObserver.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutationObserver.disconnect();
      timers.forEach((t) => clearTimeout(t));
    };
  }, []);
}
