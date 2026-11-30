import { site } from '@/content/site';
import { Section } from '@/components/ui/Section';

/** Renders nothing until site.testimonials has at least one real entry. */
export function Testimonials() {
  if (site.testimonials.length === 0) return null;
  return (
    <Section id="testimonials" eyebrow="Testimonials" title="What clients say" tone="surface">
      <div className="grid gap-6 md:grid-cols-2">
        {site.testimonials.map((t) => (
          <figure key={t.name} className="card p-6" data-reveal>
            <blockquote className="text-lg text-ink">“{t.quote}”</blockquote>
            <figcaption className="mt-4 text-[15px] text-muted">
              <span className="font-semibold text-ink">{t.name}</span>, {t.role}, {t.company}
            </figcaption>
          </figure>
        ))}
      </div>
    </Section>
  );
}
