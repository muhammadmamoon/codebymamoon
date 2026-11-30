import 'server-only';
import { unstable_cache } from 'next/cache';
import type { StaticImageData } from 'next/image';
import { nicheLabel, site } from '@/content/site';
import { getPool } from './db';

/**
 * Editable content: services, case studies, demos, tech stack and pricing can be changed in /admin/content.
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
export type EditableCaseStudy = {
  slug: string;
  client: string;
  clientType: string;
  title: string;
  problem: string;
  solution: string;
  /** Should contain a number, e.g. "Mobile load time 4.1s → 1.3s". Empty = hidden. */
  result: string;
  stack: string[];
  link: string;
  /** '' (no image), 'builtin:<key>' (bundled screenshot), '/media/<id>' (uploaded in the admin) or an https URL. */
  image: string;
  imageAlt: string;
};
export type EditableDemo = { title: string; description: string; stack: string[]; link: string };
export type EditableContent = {
  services: EditableService[];
  caseStudies: EditableCaseStudy[];
  demos: EditableDemo[];
  techStack: StackGroup[];
  pricing: PricingContent;
};
export type ContentSection = keyof EditableContent;

export const CONTENT_SECTIONS: ContentSection[] = ['services', 'caseStudies', 'demos', 'techStack', 'pricing'];

/** Screenshots bundled with the code (src/content/images), keyed by the default case study slug. */
const BUILTIN_IMAGES: Record<string, StaticImageData> = Object.fromEntries(
  site.caseStudies.filter((c) => c.image).map((c) => [c.slug, c.image!.src]),
);

/** Turns a stored image reference into something next/image can render. */
export function resolveImage(ref: string): { src: StaticImageData | string; external: boolean; hoverUrl: string } | null {
  if (ref.startsWith('builtin:')) {
    const img = BUILTIN_IMAGES[ref.slice(8)];
    return img ? { src: img, external: false, hoverUrl: `/_next/image?url=${encodeURIComponent(img.src)}&w=1080&q=70` } : null;
  }
  if (ref.startsWith('/media/')) return { src: ref, external: false, hoverUrl: `/_next/image?url=${encodeURIComponent(ref)}&w=1080&q=70` };
  if (/^https:\/\//.test(ref)) return { src: ref, external: true, hoverUrl: ref };
  return null;
}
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
    caseStudies: site.caseStudies.map((c) => ({
      slug: c.slug,
      client: c.client,
      clientType: c.clientType,
      title: c.title,
      problem: c.problem,
      solution: c.solution,
      result: c.result,
      stack: [...c.stack],
      link: c.link ?? '',
      image: c.image ? `builtin:${c.slug}` : '',
      imageAlt: c.image?.alt ?? '',
    })),
    demos: site.demos.map((d) => ({ title: d.title, description: d.description, stack: [...d.stack], link: d.link })),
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

/** Only http(s) links; anything else becomes empty. */
function cleanUrl(v: unknown) {
  const s = str(v, 500);
  if (!s) return '';
  try {
    const u = new URL(s);
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.toString() : '';
  } catch {
    return '';
  }
}

function cleanImageRef(v: unknown) {
  const s = str(v, 500);
  if (/^builtin:[a-z0-9-]+$/.test(s) && BUILTIN_IMAGES[s.slice(8)]) return s;
  if (/^\/media\/[a-f0-9]{16,64}$/.test(s)) return s;
  const url = cleanUrl(s);
  return url.startsWith('https://') ? url : '';
}

export function cleanCaseStudies(v: unknown): EditableCaseStudy[] {
  if (!Array.isArray(v)) throw new Error('Case studies must be a list.');
  const used = new Set<string>();
  return v.slice(0, 20).map((raw, i) => {
    const r = (raw ?? {}) as Record<string, unknown>;
    const client = str(r.client, 120);
    const title = str(r.title, 200);
    if (!client || !title) throw new Error(`Case study ${i + 1} needs a client name and a title.`);
    let slug = slugify(str(r.slug, 40)) || slugify(client) || `case-${i + 1}`;
    for (let n = 2; used.has(slug); n++) slug = `${slug.replace(/-\d+$/, '')}-${n}`;
    used.add(slug);
    const image = cleanImageRef(r.image);
    return {
      slug,
      client,
      clientType: str(r.clientType, 60),
      title,
      problem: str(r.problem, 1000),
      solution: str(r.solution, 1000),
      result: str(r.result, 200),
      stack: list(r.stack, 12, 40),
      link: cleanUrl(r.link),
      image,
      imageAlt: image ? str(r.imageAlt, 200) || `${client} website screenshot` : '',
    };
  });
}

export function cleanDemos(v: unknown): EditableDemo[] {
  if (!Array.isArray(v)) throw new Error('Demos must be a list.');
  return v.slice(0, 30).map((raw, i) => {
    const r = (raw ?? {}) as Record<string, unknown>;
    const title = str(r.title, 120);
    if (!title) throw new Error(`Demo ${i + 1} needs a title.`);
    return { title, description: str(r.description, 400), stack: list(r.stack, 12, 40), link: cleanUrl(r.link) };
  });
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
  return {
    services: cleanServices(r.services),
    caseStudies: cleanCaseStudies(r.caseStudies),
    demos: cleanDemos(r.demos),
    techStack: cleanStack(r.techStack),
    pricing: cleanPricing(r.pricing),
  };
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
      else if (row.name === 'caseStudies') out.caseStudies = cleanCaseStudies(data);
      else if (row.name === 'demos') out.demos = cleanDemos(data);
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
      return {
        services: o.services ?? base.services,
        caseStudies: o.caseStudies ?? base.caseStudies,
        demos: o.demos ?? base.demos,
        techStack: o.techStack ?? base.techStack,
        pricing: o.pricing ?? base.pricing,
      };
    } catch (err) {
      console.error('[content] using defaults, database read failed:', err instanceof Error ? err.message : err);
      return base;
    }
  },
  ['site-content-v2'],
  { tags: [CONTENT_TAG], revalidate: 600 },
);

