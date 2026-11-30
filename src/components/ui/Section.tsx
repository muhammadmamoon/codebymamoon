import type { ReactNode } from 'react';
import { site } from '@/content/site';

export function Container({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-10 ${className}`}>{children}</div>;
}

/** h2 that gets one short RGB-split glitch as it enters (full mode). `text` feeds the ::before/::after copies. */
export function GlitchHeading({ id, text, className = '' }: { id?: string; text: string; className?: string }) {
  return (
    <h2 id={id} data-glitch data-text={text} className={`glitch font-display font-bold tracking-[-0.03em] text-fg ${className}`}>
      {text}
    </h2>
  );
}

type SectionProps = {
  id: string;
  eyebrow: string;
  title: string;
  intro?: ReactNode;
  children: ReactNode;
  className?: string;
  /** Extra data-* attributes for the <section> (effect hooks). */
  data?: Record<string, string>;
  /** Extra classes for the inner container. */
  containerClass?: string;
};

/** Anchor section: mono eyebrow with a decorative system code, glitch h2, optional intro. */
export function Section({ id, eyebrow, title, intro, children, className = '', containerClass = '', data }: SectionProps) {
  const code = site.system.sectionCodes[id];
  return (
    <section {...data} id={id} aria-labelledby={`${id}-title`} className={`relative border-t border-line py-24 sm:py-32 ${className}`}>
      <Container className={containerClass}>
        <div className="max-w-3xl">
          <p className="mono-label flex items-center gap-3 text-soft">
            <span className="inline-block h-px w-8 bg-red" aria-hidden />
            {code ? (
              <span aria-hidden className="text-muted">
                {code} {'//'}
              </span>
            ) : null}
            <span>{eyebrow}</span>
          </p>
          <GlitchHeading id={`${id}-title`} text={title} className="mt-5 text-[2.1rem] leading-[1.05] sm:text-5xl lg:text-[3.4rem]" />
          {intro ? <p className="mt-6 max-w-prose text-lg text-soft">{intro}</p> : null}
        </div>
        <div className="mt-14 sm:mt-16">{children}</div>
      </Container>
    </section>
  );
}
