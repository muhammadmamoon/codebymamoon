import { ArrowUpRight } from 'lucide-react';
import { site } from '@/content/site';
import type { EditableService, PricingContent } from '@/lib/content';
import { ButtonLink } from '@/components/ui/Button';
import { Section } from '@/components/ui/Section';
import { Filled } from '@/components/ui/Todo';

export function Pricing({ pricing, services }: { pricing: PricingContent; services: EditableService[] }) {
  const { brand } = site;
  return (
    <Section id="pricing" eyebrow="Pricing" title="Fixed quotes, clear starting points" intro={pricing.intro}>
      <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
        <div data-power className="panel brackets self-start">
          <table className="w-full text-left">
            <caption className="sr-only">Starting prices by service</caption>
            <thead className="border-b border-line">
              <tr>
                <th scope="col" className="mono-label px-5 py-4 font-normal text-muted sm:px-6">
                  Service
                </th>
                <th scope="col" className="mono-label px-5 py-4 font-normal text-muted sm:px-6">
                  Projects from
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {services.map((s, i) => (
                <tr key={s.id}>
                  <th scope="row" className="px-5 py-5 align-top font-normal sm:px-6">
                    <span className="mono-label block text-muted">
                      <span aria-hidden>{String(i + 1).padStart(2, '0')}{s.label ? ' // ' : ''}</span>
                      {s.label}
                    </span>
                    <a href={`#service-${s.id}`} className="flex min-h-[44px] items-center font-display text-base font-bold text-fg hover:text-red-hover sm:text-lg">
                      {s.title}
                    </a>
                  </th>
                  <td className="px-5 py-5 align-top sm:px-6">
                    <span className="font-display text-xl font-bold">
                      <Filled value={s.priceFrom} fallback={<span className="font-mono text-[13px] font-normal text-soft">{pricing.fallback}</span>}>
                        {(v) => <span className="text-red-hover">{v}</span>}
                      </Filled>
                    </span>
                    <Filled value={s.timeline}>{(v) => <span className="mt-1 block font-mono text-[12px] text-muted">{v}</span>}</Filled>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-5">
          <div data-power className="panel p-6">
            <h3 className="mono-label text-fg">
              <span aria-hidden className="text-red">&gt; </span>What changes the price
            </h3>
            <ul className="mt-4 space-y-2.5 text-[15px] text-soft">
              {pricing.factors.map((f, idx) => (
                <li key={idx} className="flex gap-3">
                  <span aria-hidden className="mt-[0.6em] h-px w-3 shrink-0 bg-red" />
                  {f}
                </li>
              ))}
            </ul>
          </div>
          <div data-power className="panel brackets brackets-red bg-raised p-6">
            <p className="font-display text-xl font-bold text-fg">Want a number for your project?</p>
            <p className="mt-2 text-[15px] text-soft">Tell me what you need on a short call. You get a written, fixed quote afterwards.</p>
            <ButtonLink href={brand.bookingUrl} className="mt-6 w-full sm:w-auto" magnetic track="book_call_pricing" ariaLabel={`${brand.bookingLabel} (opens Calendly in a new tab)`}>
              {brand.bookingLabel}
              <ArrowUpRight className="h-4 w-4" aria-hidden />
            </ButtonLink>
          </div>
        </div>
      </div>
    </Section>
  );
}
