import { site } from '@/content/site';
import { Chip } from '@/components/ui/Badge';
import { Section } from '@/components/ui/Section';

export function TechStack() {
  return (
    <Section id="stack" eyebrow="Tech stack" title="Tools I use every week" tone="surface">
      <dl className="grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-[repeat(5,minmax(0,1fr))]">
        {site.techStack.map((g) => (
          <div key={g.group} data-reveal>
            <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{g.group}</dt>
            <dd className="mt-3">
              <ul className="flex flex-wrap gap-2">
                {g.items.map((item) => (
                  <Chip key={item}>{item}</Chip>
                ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
