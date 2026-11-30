import { site } from '@/content/site';
import { Section } from '@/components/ui/Section';

export function Process() {
  return (
    <Section
      id="process"
      eyebrow="How I work"
      title="From first call to launch, with no surprises"
      tone="surface"
    >
      <ol className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-5">
        {site.process.map((p, i) => (
          <li key={p.step} className="relative" data-reveal>
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-accent/30 bg-accent-soft font-display text-base font-semibold text-accent-ink">
                {i + 1}
              </span>
              <span className="hidden h-px flex-1 bg-line lg:block" aria-hidden />
            </div>
            <h3 className="mt-4 font-display text-lg font-semibold text-ink">{p.step}</h3>
            <p className="mt-2 text-[15px] text-muted">{p.detail}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
