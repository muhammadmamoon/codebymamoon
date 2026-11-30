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
    const start = () => {
      const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
      const go = () => !cancelled && setMount(true);
      if (idle) idle(go, { timeout: 1500 });
      else window.setTimeout(go, 300);
    };
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener('load', start);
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
