import { Check } from 'lucide-react';
import { nicheLabel, site } from '@/content/site';
import { Badge } from '@/components/ui/Badge';
import { Section } from '@/components/ui/Section';
import { Filled } from '@/components/ui/Todo';

export function Services() {
  return (
    <Section
      id="services"
      eyebrow="Services"
      title="Three ways I can help"
      intro="Pick the one that sounds like you. Each starts with a 30-minute call and a fixed quote."
    >
      <div className="grid gap-6 lg:grid-cols-3">
        {site.services.map((s) => (
          <article key={s.id} id={`service-${s.id}`} className="card flex flex-col p-6 sm:p-7" data-reveal>
            <div>
              <Badge tone="accent">{nicheLabel[s.id]}</Badge>
            </div>
            <h3 className="mt-4 font-display text-xl font-semibold leading-snug text-ink">{s.title}</h3>
            <p className="mt-2 text-[15px] text-muted">{s.forWho}</p>

            <h4 className="mt-6 text-xs font-semibold uppercase tracking-[0.14em] text-ink">What you get</h4>
            <ul className="mt-3 space-y-2.5">
              {s.outcomes.map((o) => (
                <li key={o} className="flex gap-2.5 text-[15px] leading-snug text-ink">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
                  {o}
                </li>
              ))}
            </ul>

            <h4 className="mt-6 text-xs font-semibold uppercase tracking-[0.14em] text-ink">Deliverables</h4>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[15px] leading-snug text-muted marker:text-line">
              {s.deliverables.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>

            <div className="flex-1" aria-hidden />
            <dl className="mt-7 grid grid-cols-2 gap-4 border-t border-line pt-5 text-[15px]">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Projects from</dt>
                <dd className="mt-1 font-display text-lg font-semibold text-ink">
                  <Filled value={s.priceFrom} fallback={<span className="text-base font-medium">Quoted after a call</span>}>
                    {(v) => v}
                  </Filled>
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Timeline</dt>
                <dd className="mt-1 text-ink">
                  <Filled value={s.timeline} fallback="Set in your quote">
                    {(v) => v}
                  </Filled>
                </dd>
              </div>
            </dl>
          </article>
        ))}
      </div>
    </Section>
  );
}
