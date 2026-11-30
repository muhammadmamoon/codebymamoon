'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';

// Client-only, separate chunk: three.js never ships in the first-load bundle and never loads in lite mode.
const HeroScene = dynamic(() => import('./HeroScene'), { ssr: false });

/** Mounts the WebGL hero only in full mode, after load + idle, then fades it in over the poster. */
export function HeroSceneLoader() {
  const [mount, setMount] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (document.documentElement.dataset.fx !== 'full') return;
    let cancelled = false;
    let started = false;
    const start = () => {
      if (started) return;
      started = true;
      const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
      const go = () => !cancelled && setMount(true);
      if (idle) idle(go, { timeout: 1500 });
      else window.setTimeout(go, 300);
    };
    // three.js is ~170 kB and takes a while to parse, so it waits for the first sign of a real visitor
    // (pointer, scroll, key) or 4s, whichever comes first, and then for an idle moment. The poster covers the wait.
    const events = ['pointermove', 'pointerdown', 'wheel', 'scroll', 'keydown'] as const;
    const onFirst = () => start();
    events.forEach((e) => window.addEventListener(e, onFirst, { once: true, passive: true }));
    const fallback = window.setTimeout(start, 4000);
    return () => {
      cancelled = true;
      window.clearTimeout(fallback);
      events.forEach((e) => window.removeEventListener(e, onFirst));
    };
  }, []);

  if (!mount) return null;
  return (
    <div className={`absolute inset-0 transition-opacity duration-1000 ease-power3 ${ready ? 'opacity-100' : 'opacity-0'}`}>
      <div className="absolute inset-0 bg-bg" />
      <HeroScene onReady={() => setReady(true)} />
    </div>
  );
}
