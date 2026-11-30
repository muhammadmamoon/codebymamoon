import type { Day } from '@/lib/analytics';

const fmtDay = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });

/** Daily visitors as a single-series bar chart. HTML bars, hover tooltip per bar, and a table view for accessibility. */
export function VisitorsChart({ daily }: { daily: Day[] }) {
  const max = Math.max(1, ...daily.map((d) => d.visitors));
  const niceMax = max <= 5 ? 5 : Math.ceil(max / 5) * 5;
  const ticks = [niceMax, Math.round(niceMax / 2), 0];
  const labelIdx = new Set([0, Math.floor((daily.length - 1) / 2), daily.length - 1]);

  return (
    <figure className="panel p-5 sm:p-6">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="font-display text-lg font-bold">Visitors per day</span>
        <span className="font-mono text-[12px] text-muted">daily unique visitors · UTC days</span>
      </figcaption>

      <div className="mt-6 grid grid-cols-[2.5rem_1fr] gap-2">
        {/* Y axis */}
        <div className="relative h-48 font-mono text-[11px] text-muted" aria-hidden>
          {ticks.map((t) => (
            <span key={t} className="absolute right-0 -translate-y-1/2" style={{ top: `${100 - (t / niceMax) * 100}%` }}>
              {t}
            </span>
          ))}
        </div>

        <div className="relative h-48">
          {/* Recessive gridlines */}
          {ticks.map((t) => (
            <div key={t} aria-hidden className="absolute inset-x-0 border-t border-line" style={{ top: `${100 - (t / niceMax) * 100}%` }} />
          ))}
          <ol className="absolute inset-0 flex items-end gap-[2px]" aria-label="Daily visitors">
            {daily.map((d) => (
              <li key={d.date} className="group relative flex h-full flex-1 items-end">
                {/* Hit target is the full column; the bar is the mark. */}
                <div
                  className="w-full rounded-t-[4px] bg-red transition-opacity group-hover:opacity-80"
                  style={{ height: `${(d.visitors / niceMax) * 100}%`, minHeight: d.visitors ? 2 : 0 }}
                />
                <div
                  role="tooltip"
                  className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden -translate-x-1/2 whitespace-nowrap border border-line bg-raised px-2.5 py-1.5 font-mono text-[12px] text-fg group-hover:block"
                >
                  {fmtDay(d.date)} · {d.visitors} visitors · {d.views} views
                </div>
                <span className="sr-only">
                  {fmtDay(d.date)}: {d.visitors} visitors, {d.views} page views
                </span>
              </li>
            ))}
          </ol>
        </div>

        <div />
        <div className="relative h-5 font-mono text-[11px] text-muted" aria-hidden>
          {daily.map((d, i) =>
            labelIdx.has(i) ? (
              <span
                key={d.date}
                className="absolute top-1"
                style={{ left: `${((i + 0.5) / daily.length) * 100}%`, transform: i === 0 ? 'none' : i === daily.length - 1 ? 'translateX(-100%)' : 'translateX(-50%)' }}
              >
                {fmtDay(d.date)}
              </span>
            ) : null,
          )}
        </div>
      </div>

      <details className="mt-4">
        <summary className="cursor-pointer font-mono text-[12px] uppercase tracking-[0.12em] text-soft hover:text-fg">Show as table</summary>
        <div className="mt-3 max-h-64 overflow-auto">
          <table className="w-full text-left font-mono text-[13px]">
            <thead className="text-muted">
              <tr>
                <th className="py-1 pr-4 font-normal">Date</th>
                <th className="py-1 pr-4 text-right font-normal">Visitors</th>
                <th className="py-1 text-right font-normal">Page views</th>
              </tr>
            </thead>
            <tbody>
              {daily.map((d) => (
                <tr key={d.date} className="border-t border-line">
                  <td className="py-1 pr-4">{d.date}</td>
                  <td className="py-1 pr-4 text-right tabular-nums">{d.visitors}</td>
                  <td className="py-1 text-right tabular-nums">{d.views}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
