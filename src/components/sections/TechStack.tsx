import type { StackGroup } from '@/lib/content';
import { Section } from '@/components/ui/Section';

function Row({ items: base, reverse }: { items: string[]; reverse?: boolean }) {
  // Repeat short rows so one copy is always wider than the viewport (no gap in the loop).
  const items = Array.from({ length: Math.max(1, Math.ceil(16 / base.length)) }, () => base).flat();
  const item = (label: string, idx: number, hidden?: boolean) => (
    <li
      key={(hidden ? 'b-' : 'a-') + label + idx}
      aria-hidden={hidden || undefined}
      className="mr-3 flex shrink-0 items-center gap-3 border border-line bg-surface px-4 py-3 font-mono text-[13px] uppercase tracking-[0.12em] text-soft transition-colors hover:border-red/50 hover:text-fg"
    >
      <span aria-hidden className="h-1 w-1 bg-red" />
      {label}
    </li>
  );
  return (
    <div className="marquee overflow-hidden">
      {/* Second copy is aria-hidden: it only exists to make the loop seamless. */}
      <ul className={`marquee-track ${reverse ? 'reverse' : ''}`}>
        {items.map((l, i) => item(l, i))}
        {items.map((l, i) => item(l, i, true))}
      </ul>
    </div>
  );
}

export function TechStack({ groups }: { groups: StackGroup[] }) {
  const half = Math.ceil(groups.length / 2);
  const rowA = groups.slice(0, half).flatMap((g) => g.items);
  const rowB = groups.slice(half).flatMap((g) => g.items);

  return (
    <Section id="stack" eyebrow="Tech stack" title="Tools I use every week">
      {/* Grouped list: the canonical, readable version (also what crawlers read). */}
      <dl className="grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-5">
        {groups.map((g, idx) => (
          <div key={idx} data-reveal>
            <dt className="mono-label text-muted">
              <span aria-hidden className="text-red">&gt; </span>
              {g.group}
            </dt>
            <dd className="mt-2 text-[15px] leading-relaxed text-soft">{g.items.join(', ')}</dd>
          </div>
        ))}
      </dl>

      <div aria-hidden className="mt-14 space-y-3 sm:-mx-6 lg:-mx-10">
        {rowA.length ? <Row items={rowA} /> : null}
        {rowB.length ? <Row items={rowB} reverse /> : null}
      </div>
    </Section>
  );
}
