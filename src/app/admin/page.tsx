import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getDashboard, type Row } from '@/lib/analytics';
import { SESSION_COOKIE, verifySessionToken } from '@/lib/auth';
import { VisitorsChart } from './VisitorsChart';

export const dynamic = 'force-dynamic';

const RANGES = [7, 30, 90] as const;

function delta(cur: number, prev: number) {
  if (!prev) return cur ? 'new' : '—';
  const pct = Math.round(((cur - prev) / prev) * 100);
  return `${pct > 0 ? '+' : ''}${pct}% vs previous`;
}

function Tile({ label, value, note }: { label: string; value: string | number; note?: string }) {
  return (
    <div className="panel p-5">
      <p className="mono-label text-muted">{label}</p>
      <p className="mt-2 font-display text-4xl font-bold tabular-nums text-fg">{value}</p>
      {note ? <p className="mt-1 font-mono text-[12px] text-soft">{note}</p> : null}
    </div>
  );
}

function Breakdown({ title, rows, first = 'Name' }: { title: string; rows: Row[]; first?: string }) {
  const max = Math.max(1, ...rows.map((r) => r.views));
  return (
    <section className="panel p-5">
      <h2 className="mono-label text-fg">
        <span className="text-red">&gt; </span>
        {title}
      </h2>
      {rows.length === 0 ? (
        <p className="mt-4 font-mono text-[13px] text-muted">No data yet.</p>
      ) : (
        <table className="mt-3 w-full text-left text-[14px]">
          <thead className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
            <tr>
              <th className="py-1.5 font-normal">{first}</th>
              <th className="py-1.5 text-right font-normal">Visitors</th>
              <th className="py-1.5 text-right font-normal">Views</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.label} className="border-t border-line">
                <td className="relative max-w-0 py-2 pr-3">
                  {/* Proportion bar behind the label (recessive) */}
                  <span aria-hidden className="absolute inset-y-1 left-0 bg-red/10" style={{ width: `${(r.views / max) * 100}%` }} />
                  <span className="relative block truncate font-mono text-[13px]" title={r.label}>
                    {r.label}
                  </span>
                </td>
                <td className="w-20 py-2 text-right tabular-nums">{r.visitors}</td>
                <td className="w-20 py-2 text-right tabular-nums text-soft">{r.views}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

export default async function AdminDashboard({ searchParams }: { searchParams: { days?: string } }) {
  if (!(await verifySessionToken(cookies().get(SESSION_COOKIE)?.value))) redirect('/admin/login');

  const days = RANGES.find((r) => String(r) === searchParams.days) ?? 30;
  let data: Awaited<ReturnType<typeof getDashboard>> = null;
  let error: string | null = null;
  try {
    data = await getDashboard(days);
  } catch (err) {
    error = err instanceof Error ? err.message : 'Query failed';
  }

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 lg:px-10">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
        <div>
          <p className="mono-label text-muted">
            <span className="text-red">&gt; </span>cbm admin
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold">Visitors</h1>
        </div>
        <div className="flex items-center gap-2">
          <nav aria-label="Date range" className="flex border border-line">
            {RANGES.map((r) => (
              <Link
                key={r}
                href={`/admin?days=${r}`}
                aria-current={r === days ? 'page' : undefined}
                className={`inline-flex min-h-[40px] items-center px-3.5 font-mono text-[12px] uppercase tracking-[0.12em] ${r === days ? 'bg-fg text-bg' : 'text-soft hover:text-fg'}`}
              >
                {r}d
              </Link>
            ))}
          </nav>
          <Link href="/admin/content" className="inline-flex min-h-[40px] items-center border border-line px-3.5 font-mono text-[12px] uppercase tracking-[0.12em] text-soft hover:text-fg">
            Edit content
          </Link>
          <Link href="/" className="inline-flex min-h-[40px] items-center border border-line px-3.5 font-mono text-[12px] uppercase tracking-[0.12em] text-soft hover:text-fg">
            Site
          </Link>
          <form action="/api/admin/logout" method="POST">
            <button className="min-h-[40px] border border-line px-3.5 font-mono text-[12px] uppercase tracking-[0.12em] text-soft hover:border-red hover:text-red-hover">
              Log out
            </button>
          </form>
        </div>
      </header>

      {error ? (
        <p role="alert" className="panel mt-8 p-5 font-mono text-sm text-red-hover">
          Database error: {error}. Check the MYSQL_* variables and that db/schema.sql has been run.
        </p>
      ) : !data ? (
        <div className="panel mt-8 p-5 text-soft">
          <p>The database isn’t configured, so there’s nothing to show yet.</p>
          <p className="mt-2 font-mono text-[13px]">Set MYSQL_HOST, MYSQL_USER, MYSQL_PASSWORD and MYSQL_DATABASE, then run db/schema.sql.</p>
        </div>
      ) : (
        <div className="mt-8 space-y-5">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <Tile label={`Visitors · ${days}d`} value={data.visitors} note={delta(data.visitors, data.prevVisitors)} />
            <Tile label={`Page views · ${days}d`} value={data.views} note={delta(data.views, data.prevViews)} />
            <Tile
              label="Book-a-call clicks"
              value={data.bookClicks}
              note={data.visitors ? `${((data.bookClicks / data.visitors) * 100).toFixed(1)}% of visitors` : undefined}
            />
            <Tile label="Contact form messages" value={data.contactSubmissions} />
          </div>

          <VisitorsChart daily={data.daily} />

          <div className="grid gap-5 lg:grid-cols-2">
            <Breakdown title="Top pages" rows={data.pages} first="Page" />
            <Breakdown title="Referrers" rows={data.referrers} first="Source" />
            <Breakdown title="Campaigns (utm_source / utm_campaign)" rows={data.campaigns} first="Campaign" />
            <Breakdown title="Countries" rows={data.countries} first="Country" />
            <Breakdown title="Devices" rows={data.devices} first="Device" />
            <Breakdown title="Browsers" rows={data.browsers} first="Browser" />
          </div>

          <div className="grid gap-5 lg:grid-cols-[1fr_2fr]">
            <section className="panel p-5">
              <h2 className="mono-label text-fg">
                <span className="text-red">&gt; </span>Clicks &amp; events
              </h2>
              {data.events.length === 0 ? (
                <p className="mt-4 font-mono text-[13px] text-muted">No events yet.</p>
              ) : (
                <table className="mt-3 w-full text-left font-mono text-[13px]">
                  <tbody>
                    {data.events.map((e) => (
                      <tr key={e.name} className="border-t border-line">
                        <td className="py-2">{e.name}</td>
                        <td className="py-2 text-right tabular-nums">{e.count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </section>

            <section className="panel p-5">
              <h2 className="mono-label text-fg">
                <span className="text-red">&gt; </span>Latest contact messages
              </h2>
              {data.recentContacts.length === 0 ? (
                <p className="mt-4 font-mono text-[13px] text-muted">No messages yet.</p>
              ) : (
                <ul className="mt-3 divide-y divide-line">
                  {data.recentContacts.map((c) => (
                    <li key={c.id} className="py-3">
                      <p className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="font-medium">
                          {c.name}{' '}
                          <a href={`mailto:${c.email}`} className="link font-mono text-[13px]">
                            {c.email}
                          </a>
                        </span>
                        <span className="font-mono text-[12px] text-muted">
                          {new Date(c.created_at).toISOString().slice(0, 16).replace('T', ' ')} UTC · {c.status}
                        </span>
                      </p>
                      <p className="mt-1 text-[14px] text-soft">{c.message}</p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          <p className="font-mono text-[12px] text-muted">
            Cookieless: visitors are counted with a daily-rotating hash; no IP addresses are stored. Bots, Do-Not-Track and GPC requests are
            skipped. Country needs Vercel hosting.
          </p>
        </div>
      )}
    </div>
  );
}
