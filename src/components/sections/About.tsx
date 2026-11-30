import Image from 'next/image';
import { isFilled, site } from '@/content/site';
import { Section } from '@/components/ui/Section';
import { Filled } from '@/components/ui/Todo';

export function About() {
  const { about, brand } = site;
  const facts: { label: string; value: string }[] = [
    { label: 'Founder', value: `${brand.founder}, ${brand.role}` },
    { label: 'Based in', value: brand.location },
    { label: 'Time zone', value: brand.timezone },
  ];
  return (
    <Section id="about" eyebrow="About" title={`Hi, I’m ${brand.founder.split(' ')[1]}.`}>
      <div className="grid items-start gap-12 md:grid-cols-[minmax(0,340px)_1fr] lg:gap-20">
        <figure data-reveal="clip" className="panel brackets brackets-red mx-auto w-full max-w-[340px] p-3">
          <div className="duotone relative aspect-[4/5] w-full overflow-hidden">
            <Image src={about.photo.src} alt={about.photo.alt} fill sizes="(min-width: 768px) 340px, 90vw" className="object-cover object-[50%_28%]" />
          </div>
          <figcaption aria-hidden className="mono-label flex justify-between px-1 pt-3 text-muted">
            <span>ID // M.MAMOON</span>
            <span className="text-red">● REC</span>
          </figcaption>
        </figure>

        <div data-reveal>
          <div className="max-w-prose space-y-5 text-lg text-fg/90">
            {about.paragraphs.map((p) => (
              <p key={p.slice(0, 24)}>{p}</p>
            ))}
          </div>

          <dl className="mt-10 grid max-w-prose gap-px border border-line bg-line sm:grid-cols-2">
            {facts.map((f, i) => (
              // Last fact spans both columns while working hours are still a placeholder (keeps the grid even).
              <div key={f.label} className={`bg-surface p-4 ${i === facts.length - 1 && !isFilled(brand.workingHours) ? 'sm:col-span-2' : ''}`}>
                <dt className="mono-label text-muted">{f.label}</dt>
                <dd className="mt-1 text-fg">{f.value}</dd>
              </div>
            ))}
            <Filled value={brand.workingHours}>
              {(v) => (
                <div className="bg-surface p-4">
                  <dt className="mono-label text-muted">Working hours</dt>
                  <dd className="mt-1 text-fg">{v}</dd>
                </div>
              )}
            </Filled>
          </dl>
        </div>
      </div>
    </Section>
  );
}
