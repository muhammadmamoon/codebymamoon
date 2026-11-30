import 'server-only';
import { createHash } from 'crypto';
import type { RowDataPacket } from 'mysql2/promise';
import { getPool } from './db';

/*
 * First-party, cookieless visitor analytics.
 * - No cookies, no localStorage, no raw IP addresses stored.
 * - visitor_id = first 16 hex chars of sha256(salt | UTC date | ip | user agent). It changes every day, so the same
 *   person can't be followed across days, and the IP can't be recovered from it.
 * - Bots, Do-Not-Track and Global Privacy Control requests are not recorded.
 */

const BOT_RE = /bot|crawl|spider|slurp|preview|facebookexternalhit|headless|lighthouse|pagespeed|pingdom|uptime|curl|wget|python|axios|node-fetch|go-http/i;

export function shouldSkip(headers: Headers) {
  const ua = headers.get('user-agent') ?? '';
  return !ua || BOT_RE.test(ua) || headers.get('dnt') === '1' || headers.get('sec-gpc') === '1';
}

export function visitorId(headers: Headers) {
  const ip = (headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || headers.get('x-real-ip') || 'unknown';
  const ua = headers.get('user-agent') ?? '';
  const salt = process.env.TRACKING_SALT || process.env.ADMIN_SESSION_SECRET || 'cbm-default-salt';
  const day = new Date().toISOString().slice(0, 10);
  return createHash('sha256').update(`${salt}|${day}|${ip}|${ua}`).digest('hex').slice(0, 16);
}

export function parseUserAgent(ua: string) {
  const device = /iPad|Tablet|Android(?!.*Mobile)/i.test(ua) ? 'tablet' : /Mobi|iPhone|Android/i.test(ua) ? 'mobile' : 'desktop';
  const browser = /Edg\//.test(ua)
    ? 'Edge'
    : /OPR\//.test(ua)
      ? 'Opera'
      : /SamsungBrowser/.test(ua)
        ? 'Samsung Internet'
        : /Firefox\//.test(ua)
          ? 'Firefox'
          : /Chrome\//.test(ua)
            ? 'Chrome'
            : /Safari\//.test(ua)
              ? 'Safari'
              : 'Other';
  const os = /Windows/.test(ua)
    ? 'Windows'
    : /iPhone|iPad|iPod/.test(ua)
      ? 'iOS'
      : /Mac OS X/.test(ua)
        ? 'macOS'
        : /Android/.test(ua)
          ? 'Android'
          : /Linux/.test(ua)
            ? 'Linux'
            : 'Other';
  return { device, browser, os };
}

const clip = (v: unknown, max: number) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : null);

export function refHost(referrer: unknown, ownHost: string | null) {
  const r = clip(referrer, 500);
  if (!r) return null;
  try {
    const host = new URL(r).hostname.replace(/^www\./, '');
    return ownHost && host === ownHost.replace(/^www\./, '') ? null : host.slice(0, 255);
  } catch {
    return null;
  }
}

export type TrackInput = {
  type: 'pageview' | 'event';
  path: string;
  referrer?: string;
  search?: string;
  name?: string;
  label?: string;
};

export async function record(input: TrackInput, headers: Headers) {
  const db = getPool();
  if (!db) return;
  const vid = visitorId(headers);
  const path = (clip(input.path, 255) ?? '/').split('?')[0];

  if (input.type === 'event') {
    const name = clip(input.name, 60);
    if (!name || !/^[a-z0-9_]+$/.test(name)) return;
    await db.execute('INSERT INTO events (visitor_id, name, label, path) VALUES (?, ?, ?, ?)', [vid, name, clip(input.label, 255), path]);
    return;
  }

  const ua = headers.get('user-agent') ?? '';
  const { device, browser, os } = parseUserAgent(ua);
  const params = new URLSearchParams(typeof input.search === 'string' ? input.search.slice(0, 500) : '');
  const country = (headers.get('x-vercel-ip-country') ?? '').slice(0, 2).toUpperCase() || null;
  await db.execute(
    `INSERT INTO page_views (visitor_id, path, referrer_host, utm_source, utm_medium, utm_campaign, country, device, browser, os)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      vid,
      path,
      refHost(input.referrer, headers.get('host')),
      clip(params.get('utm_source'), 100),
      clip(params.get('utm_medium'), 100),
      clip(params.get('utm_campaign'), 100),
      country,
      device,
      browser,
      os,
    ],
  );
}

/** Server-side event (e.g. a successful contact-form submission). Never throws. */
export async function recordServerEvent(name: string, headers: Headers, path = '/') {
  try {
    if (!shouldSkip(headers)) await record({ type: 'event', name, path }, headers);
  } catch (err) {
    console.error('[analytics] event failed:', err instanceof Error ? err.message : err);
  }
}

/* ------------------------------------------------------------------ */
/* Dashboard queries                                                    */
/* ------------------------------------------------------------------ */

export type Row = { label: string; views: number; visitors: number };
export type Day = { date: string; views: number; visitors: number };

export type Dashboard = {
  days: number;
  views: number;
  visitors: number;
  prevViews: number;
  prevVisitors: number;
  bookClicks: number;
  contactSubmissions: number;
  daily: Day[];
  pages: Row[];
  referrers: Row[];
  campaigns: Row[];
  countries: Row[];
  devices: Row[];
  browsers: Row[];
  events: { name: string; count: number }[];
  recentContacts: { id: number; created_at: Date; name: string; email: string; message: string; status: string }[];
};

type Q = RowDataPacket & Record<string, unknown>;

export async function getDashboard(days: number): Promise<Dashboard | null> {
  const db = getPool();
  if (!db) return null;
  const since = `created_at >= UTC_TIMESTAMP() - INTERVAL ${days} DAY`;
  const prev = `created_at >= UTC_TIMESTAMP() - INTERVAL ${days * 2} DAY AND created_at < UTC_TIMESTAMP() - INTERVAL ${days} DAY`;
  const VIS = 'COUNT(DISTINCT visitor_id, DATE(created_at))'; // ids rotate daily → sum of daily uniques

  const q = async (sql: string) => (await db.query<Q[]>(sql))[0];
  const breakdown = async (expr: string, limit = 10) =>
    (await q(`SELECT ${expr} AS label, COUNT(*) AS views, ${VIS} AS visitors FROM page_views WHERE ${since} GROUP BY label ORDER BY views DESC LIMIT ${limit}`)).map(
      (r) => ({ label: String(r.label), views: Number(r.views), visitors: Number(r.visitors) }),
    );

  const [[cur], [old], dailyRows, events, [contacts], recent] = await Promise.all([
    q(`SELECT COUNT(*) AS views, ${VIS} AS visitors FROM page_views WHERE ${since}`),
    q(`SELECT COUNT(*) AS views, ${VIS} AS visitors FROM page_views WHERE ${prev}`),
    q(`SELECT DATE_FORMAT(created_at, '%Y-%m-%d') AS d, COUNT(*) AS views, COUNT(DISTINCT visitor_id) AS visitors FROM page_views WHERE ${since} GROUP BY d ORDER BY d`),
    q(`SELECT name, COUNT(*) AS c FROM events WHERE ${since} GROUP BY name ORDER BY c DESC`),
    q(`SELECT COUNT(*) AS c FROM contact_submissions WHERE ${since}`),
    q(`SELECT id, created_at, name, email, LEFT(message, 160) AS message, status FROM contact_submissions ORDER BY created_at DESC LIMIT 10`),
  ]);

  const [pages, referrers, campaigns, countries, devices, browsers] = await Promise.all([
    breakdown('path'),
    breakdown("COALESCE(referrer_host, 'Direct / none')"),
    breakdown("CONCAT(COALESCE(utm_source, '—'), ' / ', COALESCE(utm_campaign, '—'))"),
    breakdown("COALESCE(country, '??')"),
    breakdown('device', 5),
    breakdown('browser', 6),
  ]);

  // Fill missing days so the chart has one bar per day.
  const byDate = new Map(dailyRows.map((r) => [String(r.d), r]));
  const daily: Day[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
    const r = byDate.get(d);
    daily.push({ date: d, views: Number(r?.views ?? 0), visitors: Number(r?.visitors ?? 0) });
  }

  const ev = events.map((e) => ({ name: String(e.name), count: Number(e.c) }));
  return {
    days,
    views: Number(cur.views),
    visitors: Number(cur.visitors),
    prevViews: Number(old.views),
    prevVisitors: Number(old.visitors),
    bookClicks: ev.filter((e) => e.name.startsWith('book_call')).reduce((s, e) => s + e.count, 0),
    contactSubmissions: Number(contacts.c),
    daily,
    pages,
    referrers,
    campaigns: campaigns.filter((c) => c.label !== '— / —'),
    countries,
    devices,
    browsers,
    events: ev,
    recentContacts: recent.map((r) => ({
      id: Number(r.id),
      created_at: r.created_at as Date,
      name: String(r.name),
      email: String(r.email),
      message: String(r.message),
      status: String(r.status),
    })),
  };
}
