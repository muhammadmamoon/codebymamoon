import Image from 'next/image';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { site } from '@/content/site';
import { ButtonLink } from '@/components/ui/Button';
import { Container } from '@/components/ui/Section';
import { Filled } from '@/components/ui/Todo';
import { HeroSceneLoader } from '@/components/fx/HeroSceneLoader';
import poster from '../../../public/hero-poster.webp';

export function Hero() {
  const { hero, brand, system } = site;
  return (
    <section id="home" aria-labelledby="home-title" className="relative isolate overflow-hidden">
      {/* Backdrop: static poster (always in HTML), a CSS glow, then the WebGL scene in full mode. Decorative. */}
      <div aria-hidden className="absolute inset-0 -z-10">
        <Image
          src={poster}
          alt=""
          priority
          fill
          sizes="100vw"
          className="object-cover object-[70%_50%] opacity-70 md:opacity-90"
        />
        <div className="absolute inset-0 bg-[radial-gradient(60%_55%_at_75%_45%,rgba(255,45,45,0.10),transparent_70%)]" />
        <HeroSceneLoader />
        <div className="absolute inset-0 bg-gradient-to-r from-bg via-bg/80 to-bg/10 md:via-bg/55" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-bg to-transparent" />
        <div className="grid-lines absolute inset-0 opacity-[0.18]" />
      </div>

      <Container className="relative flex min-h-[calc(100svh-4rem)] flex-col justify-center pb-16 pt-14 sm:pt-20">
        <p className="mono-label flex items-center gap-3 text-soft">
          <span className="inline-block h-px w-8 bg-red" aria-hidden />
          {hero.eyebrow}
        </p>

        <h1
          id="home-title"
          data-hero-title
          className="mt-6 max-w-[15ch] font-display text-[2.6rem] font-bold leading-[0.98] tracking-[-0.04em] text-fg sm:text-6xl lg:text-[5.4rem]"
        >
          {hero.headline}
        </h1>

        <p className="mt-7 max-w-[54ch] text-lg text-soft sm:text-xl sm:leading-relaxed">{hero.subheadline}</p>

        <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
          <ButtonLink href={brand.bookingUrl} size="lg" magnetic track="book_call_hero" ariaLabel={`${brand.bookingLabel} (opens Calendly in a new tab)`}>
            {brand.bookingLabel}
            <ArrowUpRight className="h-4 w-4" aria-hidden />
          </ButtonLink>
          <ButtonLink href="#case-studies" variant="secondary" size="lg" magnetic>
            See case studies
            <ArrowDownRight className="h-4 w-4" aria-hidden />
          </ButtonLink>
        </div>

        <Filled value={hero.proofLine}>
          {(v) => <p className="mt-10 max-w-[60ch] border-l border-red pl-4 text-[15px] text-soft">{v}</p>}
        </Filled>

        <ul className="mt-14 grid gap-px border border-line bg-line sm:grid-cols-3">
          {hero.audiences.map((a, i) => (
            <li key={a.niche} className="bg-bg/85">
              <a href={`#service-${a.niche}`} className="group flex h-full flex-col gap-1 p-4 transition-colors hover:bg-surface sm:p-5">
                <span className="mono-label text-muted">
                  <span aria-hidden>0{i + 1} {'//'} </span>
                  <span className="text-fg group-hover:text-red-hover">{a.label}</span>
                </span>
                <span className="text-[15px] leading-snug text-soft">{a.outcome}</span>
              </a>
            </li>
          ))}
        </ul>

        {/* Decorative data overlays */}
        <div aria-hidden className="pointer-events-none absolute right-6 top-10 hidden flex-col items-end gap-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-muted lg:flex">
          {system.heroOverlays.map((o) => (
            <span key={o}>{o}</span>
          ))}
        </div>
      </Container>
    </section>
  );
}
