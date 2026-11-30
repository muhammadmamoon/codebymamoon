import type { EditableService } from '@/lib/content';
import { Section } from '@/components/ui/Section';
import { Filled } from '@/components/ui/Todo';

const WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];

export function Services({ services }: { services: EditableService[] }) {
  const n = services.length;
  return (
    <Section
      id="services"
      eyebrow="Services"
      title={`${WORDS[n] ?? n} ${n === 1 ? 'way' : 'ways'} I can help`}
      intro="Pick the one that sounds like you. Each starts with a 30-minute call and a fixed quote."
    >
      <div className="grid gap-5 lg:grid-cols-3 [perspective:1200px]">
        {services.map((s, i) => (
          <article
            key={s.id}
            id={`service-${s.id}`}
            aria-labelledby={`service-${s.id}-title`}
            data-reveal="clip"
            data-tilt
            className="panel brackets scan flex flex-col p-6 transition-colors duration-300 hover:border-red/40 sm:p-7"
          >
            <p className="mono-label flex items-center justify-between text-muted">
              <span>
                <span aria-hidden>MODULE_{String(i + 1).padStart(2, '0')}{s.label ? ` // ` : ''}</span>
                {s.label ? <span className="text-red-hover">{s.label}</span> : null}
              </span>
              <span aria-hidden className="h-1.5 w-1.5 bg-red" />
            </p>
            <h3 id={`service-${s.id}-title`} className="mt-6 font-display text-[1.6rem] font-bold leading-tight tracking-[-0.02em] text-fg">
              {s.title}
            </h3>
            {s.forWho ? <p className="mt-3 text-[15px] text-soft">{s.forWho}</p> : null}

            {s.outcomes.length ? (
              <>
            <h4 className="mono-label mt-8 text-muted">
              <span aria-hidden>&gt; </span>What you get
            </h4>
            <ul className="mt-3 space-y-2.5">
              {s.outcomes.map((o, idx) => (
                <li key={idx} className="flex gap-3 text-[15px] leading-snug text-fg">
                  <span aria-hidden className="mt-[0.55em] h-px w-3 shrink-0 bg-red" />
                  {o}
                </li>
              ))}
            </ul>
              </>
            ) : null}

            {s.deliverables.length ? (
              <>
            <h4 className="mono-label mt-8 text-muted">
              <span aria-hidden>&gt; </span>Deliverables
            </h4>
            <ul className="mt-3 space-y-1.5 font-mono text-[13px] leading-relaxed text-soft">
              {s.deliverables.map((d, idx) => (
                <li key={idx}>
                  <span aria-hidden className="text-muted">+ </span>
                  {d}
                </li>
              ))}
            </ul>
              </>
            ) : null}

            <div className="flex-1" aria-hidden />
            <dl className="mt-8 grid grid-cols-2 gap-4 border-t border-line pt-5">
              <div>
                <dt className="mono-label text-muted">Projects from</dt>
                <dd className="mt-1.5 font-display text-xl font-bold text-fg">
                  <Filled value={s.priceFrom} fallback={<span className="text-base font-medium text-soft">Quoted after a call</span>}>
                    {(v) => <span className="text-red-hover">{v}</span>}
                  </Filled>
                </dd>
              </div>
              <div>
                <dt className="mono-label text-muted">Timeline</dt>
                <dd className="mt-1.5 text-[15px] text-fg">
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
