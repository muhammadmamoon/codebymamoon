import { isFilled, site } from '@/content/site';
import { Section } from '@/components/ui/Section';
import { TodoNote } from '@/components/ui/Todo';

/** Terminal-styled native <details>: keyboard accessible, works without JS, answers are in the HTML. */
export function Faq() {
  const isDev = process.env.NODE_ENV !== 'production';
  const items = site.faq.filter((f) => isDev || isFilled(f.a));

  return (
    <Section id="faq" eyebrow="FAQ" title="Questions people ask before booking">
      <div data-reveal className="panel max-w-4xl">
        <div aria-hidden className="flex items-center gap-2 border-b border-line px-5 py-3">
          <span className="h-2.5 w-2.5 rounded-full bg-red" />
          <span className="h-2.5 w-2.5 rounded-full bg-line" />
          <span className="h-2.5 w-2.5 rounded-full bg-line" />
          <span className="mono-label ml-3 text-muted">cbm@studio: ~/faq</span>
        </div>
        <div className="divide-y divide-line">
          {items.map((f) => (
            <details key={f.q} className="group">
              <summary className="flex min-h-[60px] cursor-pointer list-none items-center gap-4 px-5 py-4 font-mono text-[15px] text-fg transition-colors hover:bg-raised [&::-webkit-details-marker]:hidden">
                <span aria-hidden className="text-red transition-transform group-open:rotate-90">&gt;</span>
                <span className="flex-1">{f.q}</span>
                <span aria-hidden className="mono-label text-muted group-open:text-red-hover">
                  <span className="group-open:hidden">[+]</span>
                  <span className="hidden group-open:inline">[−]</span>
                </span>
              </summary>
              <div className="px-5 pb-6 pl-12 text-[16px] text-soft">
                {isFilled(f.a) ? (
                  <p className="max-w-prose">
                    <span aria-hidden className="font-mono text-muted">$ </span>
                    {f.a}
                  </p>
                ) : (
                  <TodoNote text={f.a} />
                )}
              </div>
            </details>
          ))}
        </div>
      </div>
    </Section>
  );
}
