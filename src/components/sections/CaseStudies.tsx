import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { isFilled, site } from '@/content/site';
import { Badge, Chip } from '@/components/ui/Badge';
import { Section } from '@/components/ui/Section';
import { Filled, TodoNote } from '@/components/ui/Todo';

function hostname(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

export function CaseStudies() {
  const demos = site.demos.filter((d) => isFilled(d.link));
  const hiddenDemos = site.demos.filter((d) => !isFilled(d.link));

  return (
    <Section
      id="case-studies"
      eyebrow="Case studies"
      title="Client work"
      intro="Real projects for real businesses: what was wrong, what I built, and what changed."
    >
      <div className="space-y-8">
        {site.caseStudies.map((c, i) => (
          <article
            key={c.slug}
            id={`case-${c.slug}`}
            className="card grid overflow-hidden lg:grid-cols-2"
            data-reveal
            aria-labelledby={`case-${c.slug}-title`}
          >
            <div
              className={`flex items-center border-b border-line bg-paper p-4 sm:p-6 lg:border-b-0 lg:p-8 ${i % 2 ? 'lg:order-2 lg:border-l' : 'lg:border-r'}`}
            >
              {c.image ? (
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-line bg-surface shadow-[0_1px_2px_rgba(20,22,26,0.06),0_8px_24px_-12px_rgba(20,22,26,0.18)]">
                  <Image
                    src={c.image.src}
                    alt={c.image.alt}
                    fill
                    sizes="(min-width: 1152px) 480px, (min-width: 1024px) 42vw, 92vw"
                    className="object-cover object-left-top"
                  />
                </div>
              ) : (
                <div className="flex aspect-[16/10] w-full items-center justify-center rounded-lg border border-dashed border-line text-sm font-medium text-muted">
                  Screenshot coming soon
                </div>
              )}
            </div>

            <div className="flex flex-col p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="accent">{c.clientType}</Badge>
                <span className="text-sm font-medium text-muted">{c.client}</span>
              </div>
              <h3 id={`case-${c.slug}-title`} className="mt-3 font-display text-2xl font-semibold leading-snug text-ink">
                {c.title}
              </h3>

              <dl className="mt-6 space-y-4 text-[15px]">
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Problem</dt>
                  <dd className="mt-1 text-ink/90">{c.problem}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Solution</dt>
                  <dd className="mt-1 text-ink/90">{c.solution}</dd>
                </div>
                <Filled value={c.result}>
                  {(v) => (
                    <div className="rounded-xl bg-accent-soft px-4 py-3">
                      <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-accent-ink">Result</dt>
                      <dd className="mt-1 font-display text-lg font-semibold text-ink">{v}</dd>
                    </div>
                  )}
                </Filled>
              </dl>

              <div className="mt-6 flex flex-wrap items-end justify-between gap-4 pt-1 lg:mt-auto lg:pt-6">
                {c.stack.some(isFilled) ? (
                  <ul className="flex flex-wrap gap-2" aria-label="Tech stack">
                    {c.stack.filter(isFilled).map((t) => (
                      <Chip key={t}>{t}</Chip>
                    ))}
                  </ul>
                ) : (
                  c.stack.map((t, idx) => <TodoNote key={idx} text={t} />)
                )}
                {c.link ? (
                  <a href={c.link} target="_blank" rel="noopener noreferrer" className="link inline-flex min-h-[44px] items-center gap-1">
                    {hostname(c.link)}
                    <ArrowUpRight className="h-4 w-4" aria-hidden />
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                ) : null}
              </div>
            </div>
          </article>
        ))}
      </div>

      {demos.length > 0 ? (
        <div className="mt-20" data-reveal>
          <h3 className="font-display text-2xl font-semibold text-ink">Demos &amp; side builds</h3>
          <p className="mt-2 max-w-prose text-muted">
            Things I built to test ideas and show how I work. These are not client projects.
          </p>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {demos.map((d) => (
              <li key={d.title} className="card flex flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <h4 className="font-display text-lg font-semibold leading-snug text-ink">{d.title}</h4>
                  <Badge tone="demo">Demo</Badge>
                </div>
                <p className="mt-2 text-[15px] text-muted">{d.description}</p>
                <p className="mt-3 text-sm text-ink/70">{d.stack.join(' · ')}</p>
                <a
                  href={d.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link mt-auto inline-flex min-h-[44px] items-center gap-1 pt-3 text-[15px]"
                >
                  View demo
                  <ArrowUpRight className="h-4 w-4" aria-hidden />
                  <span className="sr-only">: {d.title} (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
          {hiddenDemos.map((d) => (
            <TodoNote key={d.title} text={`Demo "${d.title}" is hidden until its link is set: ${d.link}`} />
          ))}
        </div>
      ) : null}
    </Section>
  );
}
