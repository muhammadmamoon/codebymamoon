import type { ReactNode } from 'react';

type Tone = 'neutral' | 'accent' | 'demo';

const tones: Record<Tone, string> = {
  neutral: 'border-line bg-surface text-muted',
  accent: 'border-transparent bg-accent-soft text-accent-ink',
  demo: 'border-amber-300 bg-amber-50 text-amber-900',
};

export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: Tone }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-wide ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

export function Chip({ children }: { children: ReactNode }) {
  return (
    <li className="rounded-md border border-line bg-surface px-2.5 py-1 text-sm text-ink/80">{children}</li>
  );
}
