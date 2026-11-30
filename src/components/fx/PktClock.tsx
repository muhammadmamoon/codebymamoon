'use client';

import { useEffect, useState } from 'react';

/** Live local time in Karachi. Renders "PKT" on the server, then fills the time in after hydration. */
export function PktClock() {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Karachi', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <span>
      {time ? <time className="tabular-nums text-fg">{time}</time> : null} PKT
    </span>
  );
}
