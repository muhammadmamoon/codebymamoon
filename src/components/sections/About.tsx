import Image from 'next/image';
import { site } from '@/content/site';
import { Section } from '@/components/ui/Section';
import { Filled } from '@/components/ui/Todo';

export function About() {
  const { about, brand } = site;
  return (
    <Section id="about" eyebrow="About" title={`Hi, I’m ${brand.founder.split(' ')[1]}.`}>
      <div className="grid items-start gap-10 md:grid-cols-[minmax(0,320px)_1fr] lg:gap-16">
        <div className="relative mx-auto aspect-[4/5] w-full max-w-[320px] overflow-hidden rounded-2xl border border-line bg-paper" data-reveal>
          <Image
            src={about.photo.src}
            alt={about.photo.alt}
            fill
            sizes="(min-width: 768px) 320px, 90vw"
            className="object-cover object-[50%_28%]"
          />
        </div>

        <div data-reveal>
          <div className="max-w-prose space-y-5 text-lg text-ink/90">
            {about.paragraphs.map((p) => (
              <p key={p.slice(0, 24)}>{p}</p>
            ))}
          </div>

          <dl className="mt-8 grid max-w-prose gap-x-8 gap-y-5 border-t border-line pt-6 text-[15px] sm:grid-cols-2">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Founder</dt>
              <dd className="mt-1 text-ink">
                {brand.founder}, {brand.role}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Based in</dt>
              <dd className="mt-1 text-ink">{brand.location}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Time zone</dt>
              <dd className="mt-1 text-ink">{brand.timezone}</dd>
            </div>
            <Filled value={brand.workingHours}>
              {(v) => (
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Working hours</dt>
                  <dd className="mt-1 text-ink">{v}</dd>
                </div>
              )}
            </Filled>
          </dl>
        </div>
      </div>
    </Section>
  );
}
