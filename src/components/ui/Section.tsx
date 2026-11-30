import type { ReactNode } from 'react';

export function Container({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 ${className}`}>{children}</div>;
}

type SectionProps = {
  id: string;
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  children: ReactNode;
  tone?: 'paper' | 'surface';
  className?: string;
};

/** A page section with an anchor id, an eyebrow label, a heading (h2) and optional intro. */
export function Section({ id, eyebrow, title, intro, children, tone = 'paper', className = '' }: SectionProps) {
  const headingId = `${id}-title`;
  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={`py-20 sm:py-24 ${tone === 'surface' ? 'border-y border-line bg-surface' : ''} ${className}`}
    >
      <Container>
        <div className="max-w-prose" data-reveal>
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-accent">{eyebrow}</p>
          <h2 id={headingId} className="mt-3 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            {title}
          </h2>
          {intro ? <p className="mt-4 text-lg text-muted">{intro}</p> : null}
        </div>
        <div className="mt-12">{children}</div>
      </Container>
    </section>
  );
}
