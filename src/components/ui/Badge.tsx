import type { ReactNode } from 'react';

type Tone = 'neutral' | 'red' | 'demo';

const tones: Record<Tone, string> = {
  neutral: 'border-line text-soft',
  red: 'border-red/50 text-red-hover',
  demo: 'border-fg/70 bg-fg text-bg',
};

export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: Tone }) {
  return (
    <span className={`inline-flex items-center border px-2 py-0.5 font-mono text-[11px] uppercase tracking-[0.16em] ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function Chip({ children }: { children: ReactNode }) {
  return <li className="border border-line bg-bg px-2.5 py-1 font-mono text-[12px] text-soft">{children}</li>;
}
