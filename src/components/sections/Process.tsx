import { site } from '@/content/site';
import { Section } from '@/components/ui/Section';

// Circuit trace across five columns (node centres at x = 100, 300, 500, 700, 900), with right-angle jogs between nodes.
const TRACE = 'M0 24 H170 V10 H230 V24 H370 V38 H430 V24 H570 V10 H630 V24 H770 V38 H830 V24 H1000';

export function Process() {
  const steps = site.process;
  return (
    <Section id="process" eyebrow="How I work" title="From first call to launch, with no surprises" data={{ 'data-circuit-section': '' }}>
      <div className="relative">
        {/* Desktop: horizontal circuit trace. Drawn fully by default; JS scrubs it with scroll in full mode. */}
        <svg aria-hidden viewBox="0 0 1000 48" preserveAspectRatio="none" className="absolute inset-x-0 top-0 hidden h-12 w-full lg:block">
          <path d={TRACE} fill="none" stroke="#26262C" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <path data-circuit-path d={TRACE} fill="none" stroke="#FF2D2D" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        </svg>
        {/* Mobile/tablet: vertical trace on the left. */}
        <div aria-hidden className="absolute bottom-6 left-[19px] top-6 w-px bg-line lg:hidden">
          <div data-circuit-line className="h-full w-px origin-top bg-red" />
        </div>

        <ol className="relative grid gap-10 lg:grid-cols-5 lg:gap-6">
          {steps.map((p, i) => (
            <li key={p.step} data-step={i} className="group relative pl-14 lg:pl-0" data-reveal>
              <div className="absolute left-0 top-0 lg:static lg:flex lg:h-12 lg:items-center lg:justify-center">
                <span
                  className="flex h-10 w-10 items-center justify-center border border-red bg-bg font-mono text-[13px] text-red-hover transition-[background-color,color,box-shadow] duration-300 group-[.is-lit]:bg-red group-[.is-lit]:text-bg group-[.is-lit]:shadow-[0_0_24px_rgba(255,45,45,0.45)]"
                >
                  {String(i + 1).padStart(2, '0')}
                </span>
              </div>
              <h3 className="font-display text-lg font-bold text-fg lg:mt-6 lg:text-center">{p.step}</h3>
              <p className="mt-2 text-[15px] text-soft lg:text-center">{p.detail}</p>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}
