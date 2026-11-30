import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { site } from '@/content/site';
import { ButtonLink } from '@/components/ui/Button';
import { Container } from '@/components/ui/Section';
import { Filled } from '@/components/ui/Todo';

export function Hero() {
  const { hero, brand } = site;
  return (
    <section id="home" aria-labelledby="home-title" className="pb-20 pt-14 sm:pb-24 sm:pt-20 lg:pt-24">
      <Container className="grid items-center gap-12 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-accent">{hero.eyebrow}</p>
          <h1
            id="home-title"
            className="mt-4 font-display text-[2.4rem] font-semibold leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-[3.6rem]"
          >
            {hero.headline}
          </h1>
          <p className="mt-6 max-w-prose text-lg text-muted sm:text-xl sm:leading-relaxed">{hero.subheadline}</p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <ButtonLink href={brand.bookingUrl} size="lg" ariaLabel={`${brand.bookingLabel} (opens Calendly in a new tab)`}>
              {brand.bookingLabel}
              <ArrowUpRight className="h-4 w-4" aria-hidden />
            </ButtonLink>
            <ButtonLink href="#case-studies" variant="secondary" size="lg">
              See case studies
              <ArrowRight className="h-4 w-4" aria-hidden />
            </ButtonLink>
          </div>

          <Filled value={hero.proofLine}>
            {(v) => <p className="mt-8 border-l-2 border-accent pl-4 text-[15px] text-muted">{v}</p>}
          </Filled>
        </div>

        <div className="card p-2">
          <p className="px-4 pb-2 pt-3 text-xs font-semibold uppercase tracking-[0.14em] text-muted">Who I help</p>
          <ul className="divide-y divide-line">
            {hero.audiences.map((a) => (
              <li key={a.niche}>
                <a
                  href="#services"
                  className="group flex items-start justify-between gap-4 rounded-xl px-4 py-4 transition-colors hover:bg-paper"
                >
                  <span>
                    <span className="block font-display text-lg font-semibold text-ink">{a.label}</span>
                    <span className="mt-1 block text-[15px] leading-snug text-muted">{a.outcome}</span>
                  </span>
                  <ArrowRight
                    className="mt-1 h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-accent"
                    aria-hidden
                  />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
