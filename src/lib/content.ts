import 'server-only';
import { unstable_cache } from 'next/cache';
import { nicheLabel, site } from '@/content/site';
import { getPool } from './db';

/**
 * Editable content: services, tech stack and pricing can be changed in /admin/content.
 * Edits are stored in MySQL (table `site_content`, one JSON document per section). A section with no row,
 * or when the database is unavailable, falls back to the defaults in src/content/site.ts.
 */

export type EditableService = {
  id: string;
  /** Short tag shown above the title, e.g. "B2B SaaS". */
  label: string;
  title: string;
  forWho: string;
  outcomes: string[];
  deliverables: string[];
  priceFrom: string;
  timeline: string;
};
export type StackGroup = { group: string; items: string[] };
export type PricingContent = { intro: string; fallback: string; factors: string[] };
export type EditableContent = { services: EditableService[]; techStack: StackGroup[]; pricing: PricingContent };
export type ContentSection = keyof EditableContent;

export const CONTENT_SECTIONS: ContentSection[] = ['services', 'techStack', 'pricing'];
export const CONTENT_TAG = 'site-content';

export function defaultContent(): EditableContent {
  return {
    services: site.services.map((s) => ({
      id: s.id,
      label: nicheLabel[s.id],
      title: s.title,
      forWho: s.forWho,
      outcomes: [...s.outcomes],
      deliverables: [...s.deliverables],
      priceFrom: s.priceFrom,
      timeline: s.timeline,
    })),
    techStack: site.techStack.map((g) => ({ group: g.group, items: [...g.items] })),
    pricing: { intro: site.pricing.intro, fallback: site.pricing.fallback, factors: [...site.pricing.factors] },
  };
}

// ---------- validation (everything from the admin form passes through these) ----------

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');
const list = (v: unknown, maxItems: number, max: number) =>
  Array.isArray(v) ? v.map((x) => str(x, max)).filter(Boolean).slice(0, maxItems) : [];
const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);

export function cleanServices(v: unknown): EditableService[] {
  if (!Array.isArray(v)) throw new Error('Services must be a list.');
  const used = new Set<string>();
  const out = v.slice(0, 12).map((raw, i) => {
    const r = (raw ?? {}) as Record<string, unknown>;
    const title = str(r.title, 120);
    if (!title) throw new Error(`Service ${i + 1} needs a title.`);
    let id = slugify(str(r.id, 40)) || slugify(title) || `service-${i + 1}`;
    for (let n = 2; used.has(id); n++) id = `${id.replace(/-\d+$/, '')}-${n}`;
    used.add(id);
    return {
      id,
      label: str(r.label, 40),
      title,
      forWho: str(r.forWho, 300),
      outcomes: list(r.outcomes, 8, 200),
      deliverables: list(r.deliverables, 12, 200),
      priceFrom: str(r.priceFrom, 80),
      timeline: str(r.timeline, 80),
    };
  });
  if (!out.length) throw new Error('Keep at least one service.');
  return out;
}

export function cleanStack(v: unknown): StackGroup[] {
  if (!Array.isArray(v)) throw new Error('Skills must be a list.');
  const out = v
    .slice(0, 10)
    .map((raw) => {
      const r = (raw ?? {}) as Record<string, unknown>;
      return { group: str(r.group, 40), items: list(r.items, 40, 40) };
    })
    .filter((g) => g.group && g.items.length);
  if (!out.length) throw new Error('Keep at least one skill group with at least one skill.');
  return out;
}

export function cleanPricing(v: unknown): PricingContent {
  const r = (v ?? {}) as Record<string, unknown>;
  const intro = str(r.intro, 400);
  const fallback = str(r.fallback, 80);
  if (!fallback) throw new Error('Pricing needs the “no price set” text.');
  return { intro, fallback, factors: list(r.factors, 10, 200) };
}

export function cleanContent(v: unknown): EditableContent {
  const r = (v ?? {}) as Record<string, unknown>;
  return { services: cleanServices(r.services), techStack: cleanStack(r.techStack), pricing: cleanPricing(r.pricing) };
}

// ---------- storage ----------

type Overrides = Partial<EditableContent> & { updatedAt?: string };

/** Reads saved sections (uncached). Invalid rows are ignored, so a bad row can't break the site. */
export async function readOverrides(): Promise<Overrides> {
  const db = getPool();
  if (!db) return {};
  const [rows] = await db.query('SELECT name, data, updated_at FROM site_content');
  const out: Overrides = {};
  for (const row of rows as { name: string; data: string; updated_at: Date }[]) {
    try {
      const data = JSON.parse(row.data);
      if (row.name === 'services') out.services = cleanServices(data);
      else if (row.name === 'techStack') out.techStack = cleanStack(data);
      else if (row.name === 'pricing') out.pricing = cleanPricing(data);
      else continue;
      const at = new Date(row.updated_at).toISOString();
      if (!out.updatedAt || at > out.updatedAt) out.updatedAt = at;
    } catch {
      /* ignore an invalid row */
    }
  }
  return out;
}

export async function saveSection(name: ContentSection, data: unknown) {
  const db = getPool();
  if (!db) throw new Error('DATABASE_NOT_CONFIGURED');
  await db.execute(
    'INSERT INTO site_content (name, data) VALUES (?, ?) ON DUPLICATE KEY UPDATE data = VALUES(data), updated_at = CURRENT_TIMESTAMP',
    [name, JSON.stringify(data)],
  );
}

export async function resetSection(name: ContentSection) {
  const db = getPool();
  if (!db) throw new Error('DATABASE_NOT_CONFIGURED');
  await db.execute('DELETE FROM site_content WHERE name = ?', [name]);
}

/** Content for the public site: defaults merged with saved edits. Cached; saving in the admin clears the cache. */
export const getContent = unstable_cache(
  async (): Promise<EditableContent> => {
    const base = defaultContent();
    try {
      const o = await readOverrides();
      return { services: o.services ?? base.services, techStack: o.techStack ?? base.techStack, pricing: o.pricing ?? base.pricing };
    } catch (err) {
      console.error('[content] using defaults, database read failed:', err instanceof Error ? err.message : err);
      return base;
    }
  },
  ['site-content-v1'],
  { tags: [CONTENT_TAG], revalidate: 600 },
);

