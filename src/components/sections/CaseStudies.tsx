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

/** Wraps each number in the result text in a span the count-up animation can target. The final value stays in the HTML. */
function CountableText({ text }: { text: string }) {
  const parts = text.split(/(\d+(?:[.,]\d+)?)/);
  return (
    <>
      {parts.map((p, i) =>
        /^\d/.test(p) ? (
          <span key={i} data-count={p.replace(',', '')} className="tabular-nums text-red-hover">
            {p}
          </span>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  );
}

export function CaseStudies() {
  const demos = site.demos.filter((d) => isFilled(d.link));
  const hiddenDemos = site.demos.filter((d) => !isFilled(d.link));
  const total = String(site.caseStudies.length).padStart(2, '0');

  return (
    <Section
      id="case-studies"
      eyebrow="Case studies"
      title="Client work"
      intro="Real projects for real businesses: the problem, what I built, and what changed."
    >
      {/* Pinned horizontal track in full mode on ≥1024px (JS adds .hscroll-on); a vertical stack otherwise. */}
      <div data-hscroll className="relative">
        <p aria-hidden className="mono-label mb-6 hidden text-muted [.hscroll-on_&]:block">
          Scroll <span className="text-red">→</span> {total} projects
        </p>
        <div className="hscroll-track flex flex-col gap-6">
          {site.caseStudies.map((c, i) => (
            <article
              key={c.slug}
              id={`case-${c.slug}`}
              aria-labelledby={`case-${c.slug}-title`}
              data-reveal
              className="hscroll-card panel brackets grid overflow-hidden lg:grid-cols-[1.05fr_1fr]"
            >
              <div className="relative flex flex-col justify-center gap-3 border-b border-line bg-bg p-4 sm:p-6 lg:border-b-0 lg:border-r">
                <span aria-hidden className="mono-label text-muted">
                  CASE_{String(i + 1).padStart(2, '0')}/{total}
                </span>
                {c.image ? (
                  <div
                    className="rgb-split relative aspect-[16/10] w-full border border-line"
                    // Optimised (resized/WebP) copy for the hover effect; only fetched on hover.
                    style={{ ['--img' as string]: `url(/_next/image?url=${encodeURIComponent(c.image.src.src)}&w=1080&q=70)` }}
                  >
                    <Image
                      src={c.image.src}
                      alt={c.image.alt}
                      fill
                      sizes="(min-width: 1024px) 520px, 92vw"
                      className="object-cover object-left-top"
                    />
                  </div>
                ) : (
                  <div className="flex aspect-[16/10] w-full items-center justify-center border border-dashed border-line font-mono text-xs uppercase tracking-[0.16em] text-muted">
                    Screenshot pending
                  </div>
                )}
              </div>

              <div className="flex flex-col p-6 sm:p-8">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="red">{c.clientType}</Badge>
                  <span className="font-mono text-[13px] text-soft">{c.client}</span>
                </div>
                <h3 id={`case-${c.slug}-title`} className="mt-4 font-display text-2xl font-bold leading-snug tracking-[-0.02em] text-fg">
                  {c.title}
                </h3>

                <dl className="mt-6 space-y-4 text-[15px]">
                  <div>
                    <dt className="mono-label text-muted">
                      <span aria-hidden>01 </span>Problem
                    </dt>
                    <dd className="mt-1 text-soft">{c.problem}</dd>
                  </div>
                  <div>
                    <dt className="mono-label text-muted">
                      <span aria-hidden>02 </span>Solution
                    </dt>
                    <dd className="mt-1 text-soft">{c.solution}</dd>
                  </div>
                  <Filled value={c.result}>
                    {(v) => (
                      <div className="border-l-2 border-red bg-red-dim/40 px-4 py-3">
                        <dt className="mono-label text-red-hover">
                          <span aria-hidden>03 </span>Result
                        </dt>
                        <dd className="mt-1 font-display text-xl font-bold text-fg">
                          <CountableText text={v} />
                        </dd>
                      </div>
                    )}
                  </Filled>
                </dl>

                <div className="mt-6 flex flex-wrap items-end justify-between gap-4 lg:mt-auto lg:pt-6">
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
                    <a href={c.link} target="_blank" rel="noopener noreferrer" data-track="case_link" className="link inline-flex min-h-[44px] items-center gap-1 font-mono text-[13px]">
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
      </div>

      {demos.length > 0 ? (
        <div className="mt-24">
          <p className="mono-label flex items-center gap-3 text-soft">
            <span aria-hidden className="inline-block h-px w-8 bg-line" />
            Demos &amp; side builds
          </p>
          <p className="mt-3 max-w-prose text-soft">Things I built to test ideas and show how I work. These are not client projects.</p>
          <ul className="mt-8 grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
            {demos.map((d) => (
              <li key={d.title} data-reveal className="flex flex-col bg-surface p-5 transition-colors hover:bg-raised">
                <div className="flex items-start justify-between gap-3">
                  <h4 className="font-display text-lg font-bold leading-snug text-fg">{d.title}</h4>
                  <Badge tone="demo">Demo</Badge>
                </div>
                <p className="mt-2 text-[15px] text-soft">{d.description}</p>
                {d.stack.some(isFilled) ? (
                  <p className="mt-3 font-mono text-[12px] text-muted">{d.stack.filter(isFilled).join(' · ')}</p>
                ) : (
                  d.stack.map((t, idx) => <TodoNote key={idx} text={t} />)
                )}
                <a
                  href={d.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-track="demo_link"
                  className="link mt-auto inline-flex min-h-[44px] items-center gap-1 pt-3 font-mono text-[13px]"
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
