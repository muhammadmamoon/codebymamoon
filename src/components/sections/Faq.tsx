import { Plus } from 'lucide-react';
import { isFilled, site } from '@/content/site';
import { Section } from '@/components/ui/Section';
import { TodoNote } from '@/components/ui/Todo';

/** Native <details>/<summary>: keyboard accessible, works without JS, and answers are in the HTML for crawlers. */
export function Faq() {
  const isDev = process.env.NODE_ENV !== 'production';
  const items = site.faq.filter((f) => isDev || isFilled(f.a));

  return (
    <Section id="faq" eyebrow="FAQ" title="Questions people ask before booking">
      <div className="max-w-3xl divide-y divide-line border-y border-line" data-reveal>
        {items.map((f) => (
          <details key={f.q} className="group">
            <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-4 py-4 font-display text-lg font-medium text-ink [&::-webkit-details-marker]:hidden">
              {f.q}
              <Plus className="h-5 w-5 shrink-0 text-accent transition-transform duration-200 group-open:rotate-45" aria-hidden />
            </summary>
            <div className="max-w-prose pb-5 text-[16px] text-muted">{isFilled(f.a) ? f.a : <TodoNote text={f.a} />}</div>
          </details>
        ))}
      </div>
    </Section>
  );
}
