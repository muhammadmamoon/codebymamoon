'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

function send(body: Record<string, string>) {
  try {
    const data = JSON.stringify(body);
    if (navigator.sendBeacon) navigator.sendBeacon('/api/track', new Blob([data], { type: 'text/plain' }));
    else void fetch('/api/track', { method: 'POST', body: data, keepalive: true });
  } catch {
    /* analytics must never break the page */
  }
}

/** Cookieless page-view + CTA-click beacon. See src/lib/analytics.ts for what is stored. */
export function Tracker() {
  const pathname = usePathname();

  useEffect(() => {
    send({ type: 'pageview', path: pathname, referrer: document.referrer, search: window.location.search });
  }, [pathname]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest?.('[data-track]');
      if (!el) return;
      send({
        type: 'event',
        name: el.getAttribute('data-track') ?? '',
        label: el.getAttribute('href') ?? '',
        path: window.location.pathname,
      });
    };
    document.addEventListener('click', onClick, { capture: true });
    return () => document.removeEventListener('click', onClick, { capture: true });
  }, []);

  return null;
}
