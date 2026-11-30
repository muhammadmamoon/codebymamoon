'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/** Lite mode: fade [data-reveal] elements in with an IntersectionObserver (CSS handles reduced motion). */
function initLite() {
  const els = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]:not(.is-visible)'));
  if (!('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-visible'));
    return () => {};
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          io.unobserve(e.target);
        }
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.05 },
  );
  els.forEach((el) => io.observe(el));
  return () => io.disconnect();
}

/**
 * Wires up page motion after hydration. Full mode lazy-loads the GSAP/Lenis chunk (never shipped to lite visitors).
 * Re-runs on client-side navigation.
 */
export function Motion() {
  const pathname = usePathname();

  useEffect(() => {
    const html = document.documentElement;
    const header = document.querySelector('[data-header]');
    const onScroll = () => header?.classList.toggle('is-scrolled', window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    let cleanup: () => void = () => {};
    let cancelled = false;

    if (html.dataset.fx === 'full') {
      import('./full')
        .then((m) => {
          if (!cancelled) cleanup = m.initFull();
        })
        .catch(() => {
          // If the chunk fails, fall back to the lite experience.
          html.dataset.fx = 'lite';
          if (!cancelled) cleanup = initLite();
        });
    } else {
      cleanup = initLite();
    }

    return () => {
      cancelled = true;
      window.removeEventListener('scroll', onScroll);
      cleanup();
    };
  }, [pathname]);

  return null;
}
