import { site } from '@/content/site';
import { Section } from '@/components/ui/Section';

/** Renders nothing until site.testimonials has at least one real entry. Quotes get a fragmented-text reveal in full mode. */
export function Testimonials() {
  if (site.testimonials.length === 0) return null;
  return (
    <Section id="testimonials" eyebrow="Testimonials" title="What clients say">
      <div className="grid gap-5 md:grid-cols-2">
        {site.testimonials.map((t) => (
          <figure key={t.name} className="panel brackets p-6" data-reveal>
            <blockquote data-fragment className="text-lg text-fg">
              “{t.quote}”
            </blockquote>
            <figcaption className="mt-4 font-mono text-[13px] text-soft">
              <span className="text-fg">{t.name}</span> · {t.role}, {t.company}
            </figcaption>
          </figure>
        ))}
      </div>
    </Section>
  );
}
