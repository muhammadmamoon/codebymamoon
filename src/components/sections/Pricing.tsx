import { ArrowUpRight } from 'lucide-react';
import { nicheLabel, site } from '@/content/site';
import { ButtonLink } from '@/components/ui/Button';
import { Section } from '@/components/ui/Section';
import { Filled } from '@/components/ui/Todo';

export function Pricing() {
  const { pricing, services, brand } = site;
  return (
    <Section id="pricing" eyebrow="Pricing" title="Fixed quotes, clear starting points" intro={pricing.intro}>
      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <div className="card self-start overflow-hidden" data-reveal>
          <table className="w-full text-left text-[15px]">
            <caption className="sr-only">Starting prices by service</caption>
            <thead className="border-b border-line bg-paper text-xs uppercase tracking-[0.14em] text-muted">
              <tr>
                <th scope="col" className="px-5 py-3 font-semibold sm:px-6">Service</th>
                <th scope="col" className="px-5 py-3 font-semibold sm:px-6">Projects from</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {services.map((s) => (
                <tr key={s.id}>
                  <th scope="row" className="px-5 py-5 align-top font-normal sm:px-6">
                    <span className="block text-xs font-semibold uppercase tracking-[0.14em] text-accent">{nicheLabel[s.id]}</span>
                    <a href={`#service-${s.id}`} className="flex min-h-[44px] items-center font-display text-base font-semibold text-ink hover:text-accent sm:text-lg">
                      {s.title}
                    </a>
                  </th>
                  <td className="px-5 py-5 align-top sm:px-6">
                    <span className="font-display text-lg font-semibold text-ink">
                      <Filled value={s.priceFrom} fallback={<span className="text-base font-medium text-muted">{pricing.fallback}</span>}>
                        {(v) => v}
                      </Filled>
                    </span>
                    <Filled value={s.timeline}>{(v) => <span className="mt-1 block text-sm text-muted">{v}</span>}</Filled>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-6" data-reveal>
          <div className="card p-6">
            <h3 className="font-display text-lg font-semibold text-ink">What affects the price</h3>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-[15px] text-muted marker:text-accent">
              {pricing.factors.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl bg-ink p-6 text-white">
            <p className="font-display text-lg font-semibold">Want a number for your project?</p>
            <p className="mt-2 text-[15px] text-white/75">Tell me what you need on a short call. You get a written, fixed quote afterwards.</p>
            <ButtonLink href={brand.bookingUrl} variant="inverse" className="mt-5 w-full sm:w-auto" ariaLabel={`${brand.bookingLabel} (opens Calendly in a new tab)`}>
              {brand.bookingLabel}
              <ArrowUpRight className="h-4 w-4" aria-hidden />
            </ButtonLink>
          </div>
        </div>
      </div>
    </Section>
  );
}
