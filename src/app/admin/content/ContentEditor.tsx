'use client';

import { useEffect, useMemo, useRef, useState, useTransition, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import type { ContentSection, EditableContent } from '@/lib/content';
import { resetSectionAction, saveContentAction, type ActionResult } from './actions';

// Drafts keep list fields as plain text (one item per line / comma separated) so they are easy to type.
type ServiceDraft = {
  key: number;
  id: string;
  label: string;
  title: string;
  forWho: string;
  outcomes: string;
  deliverables: string;
  priceFrom: string;
  timeline: string;
};
type GroupDraft = { key: number; group: string; items: string };
type CaseDraft = {
  key: number;
  slug: string;
  client: string;
  clientType: string;
  title: string;
  problem: string;
  solution: string;
  result: string;
  stack: string;
  link: string;
  image: string;
  imageAlt: string;
};
type DemoDraft = { key: number; title: string; description: string; stack: string; link: string };
type Draft = {
  services: ServiceDraft[];
  caseStudies: CaseDraft[];
  demos: DemoDraft[];
  techStack: GroupDraft[];
  pricing: { intro: string; fallback: string; factors: string };
};

const lines = (s: string) => s.split('\n').map((x) => x.trim()).filter(Boolean);
const commas = (s: string) => s.split(/[,\n]/).map((x) => x.trim()).filter(Boolean);

// Keys for items added in the browser; start high so they never clash with the index-based keys from toDraft.
let nextKey = 100_000;
function toDraft(c: EditableContent): Draft {
  // Deterministic keys (same on server and client) so hydration matches.
  let k = 1;
  const key = () => k++;
  return {
    services: c.services.map((s) => ({
      key: key(),
      id: s.id,
      label: s.label,
      title: s.title,
      forWho: s.forWho,
      outcomes: s.outcomes.join('\n'),
      deliverables: s.deliverables.join('\n'),
      priceFrom: s.priceFrom,
      timeline: s.timeline,
    })),
    caseStudies: c.caseStudies.map((x) => ({ ...x, key: key(), stack: x.stack.join(', ') })),
    demos: c.demos.map((x) => ({ ...x, key: key(), stack: x.stack.join(', ') })),
    techStack: c.techStack.map((g) => ({ key: key(), group: g.group, items: g.items.join(', ') })),
    pricing: { intro: c.pricing.intro, fallback: c.pricing.fallback, factors: c.pricing.factors.join('\n') },
  };
}

function fromDraft(d: Draft): EditableContent {
  return {
    services: d.services.map((s) => ({
      id: s.id,
      label: s.label,
      title: s.title,
      forWho: s.forWho,
      outcomes: lines(s.outcomes),
      deliverables: lines(s.deliverables),
      priceFrom: s.priceFrom,
      timeline: s.timeline,
    })),
    caseStudies: d.caseStudies.map((x) => ({
      slug: x.slug,
      client: x.client,
      clientType: x.clientType,
      title: x.title,
      problem: x.problem,
      solution: x.solution,
      result: x.result,
      stack: commas(x.stack),
      link: x.link,
      image: x.image,
      imageAlt: x.imageAlt,
    })),
    demos: d.demos.map((x) => ({ title: x.title, description: x.description, stack: commas(x.stack), link: x.link })),
    techStack: d.techStack.map((g) => ({ group: g.group, items: commas(g.items) })),
    pricing: { intro: d.pricing.intro, fallback: d.pricing.fallback, factors: lines(d.pricing.factors) },
  };
}

function move<T>(arr: T[], i: number, dir: -1 | 1) {
  const j = i + dir;
  if (j < 0 || j >= arr.length) return arr;
  const out = [...arr];
  [out[i], out[j]] = [out[j], out[i]];
  return out;
}

const labelCls = 'mb-1.5 block font-mono text-[12px] uppercase tracking-[0.12em] text-soft';
const smallBtn =
  'min-h-[36px] border border-line px-3 font-mono text-[11px] uppercase tracking-[0.12em] text-soft hover:border-fg/60 hover:text-fg disabled:opacity-40';

function Field({ id, label, hint, children }: { id: string; label: string; hint?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className={labelCls}>
        {label}
        {hint ? <span className="ml-2 normal-case tracking-normal text-muted">{hint}</span> : null}
      </label>
      {children}
    </div>
  );
}

function SectionCard({
  title,
  intro,
  customised,
  onReset,
  busy,
  children,
}: {
  title: string;
  intro: string;
  customised: boolean;
  onReset: () => void;
  busy: boolean;
  children: ReactNode;
}) {
  return (
    <section className="mt-10">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-3">
        <div>
          <h2 className="font-display text-2xl font-bold">{title}</h2>
          <p className="mt-1 text-[14px] text-soft">{intro}</p>
        </div>
        <span className="flex items-center gap-2">
          <span className={`mono-label ${customised ? 'text-red-hover' : 'text-muted'}`}>{customised ? 'Edited' : 'Default'}</span>
          {customised ? (
            <button type="button" className={smallBtn} onClick={onReset} disabled={busy}>
              Restore default
            </button>
          ) : null}
        </span>
      </div>
      {children}
    </section>
  );
}

/** Up / Down / Remove buttons for one item in a list. */
function ItemControls({
  index,
  count,
  name,
  onMove,
  onRemove,
  minCount = 0,
}: {
  index: number;
  count: number;
  name: string;
  onMove: (dir: -1 | 1) => void;
  onRemove: () => void;
  minCount?: number;
}) {
  return (
    <div className="flex gap-2">
      <button type="button" className={smallBtn} disabled={index === 0} onClick={() => onMove(-1)} aria-label={`Move ${name} up`}>
        ↑ Up
      </button>
      <button type="button" className={smallBtn} disabled={index === count - 1} onClick={() => onMove(1)} aria-label={`Move ${name} down`}>
        ↓ Down
      </button>
      <button
        type="button"
        className={`${smallBtn} hover:!border-red hover:!text-red-hover`}
        disabled={count <= minCount}
        onClick={() => {
          if (window.confirm(`Remove ${name}?`)) onRemove();
        }}
      >
        Remove
      </button>
    </div>
  );
}

/** Screenshot for a case study: upload a file (stored in MySQL), paste an https URL, or remove it. */
function ImagePicker({
  id,
  value,
  alt,
  previews,
  onChange,
  onAltChange,
}: {
  id: string;
  value: string;
  alt: string;
  previews: Record<string, string>;
  onChange: (v: string) => void;
  onAltChange: (v: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const stored = value.startsWith('builtin:') || value.startsWith('/media/');
  const preview = value.startsWith('builtin:') ? previews[value] : /^(\/media\/|https:\/\/.+\..+)/.test(value) ? value : null;

  async function upload(file: File) {
    setError(null);
    if (file.size > 3 * 1024 * 1024) return setError('Image is larger than 3 MB. Resize or compress it first.');
    setBusy(true);
    try {
      const body = new FormData();
      body.append('file', file);
      const res = await fetch('/api/admin/media', { method: 'POST', body });
      const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (res.ok && data.url) onChange(data.url);
      else setError(data.error ?? 'Upload failed.');
    } catch {
      setError('Upload failed (network).');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-4 sm:grid-cols-[220px_1fr]">
      <div className="flex aspect-[16/10] items-center justify-center overflow-hidden border border-line bg-bg">
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="" className="h-full w-full object-cover object-left-top" />
        ) : (
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">No screenshot</span>
        )}
      </div>
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <label className={`${smallBtn} inline-flex cursor-pointer items-center ${busy ? 'pointer-events-none opacity-40' : ''}`}>
            {busy ? 'Uploading…' : value ? 'Replace image' : 'Upload image'}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/avif,image/gif"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = '';
                if (f) void upload(f);
              }}
            />
          </label>
          {value ? (
            <button type="button" className={`${smallBtn} hover:!border-red hover:!text-red-hover`} onClick={() => onChange('')}>
              Remove image
            </button>
          ) : null}
          <span className="font-mono text-[11px] text-muted">PNG/JPG/WebP, max 3 MB, ideally 16:10</span>
        </div>
        {error ? (
          <p role="alert" className="font-mono text-[12px] text-red-hover">
            {error}
          </p>
        ) : null}
        <Field id={`${id}-url`} label="Or image URL" hint="https://…">
          <input
            id={`${id}-url`}
            className="field"
            placeholder="https://example.com/screenshot.png"
            value={stored ? '' : value}
            onChange={(e) => onChange(e.target.value.trim())}
          />
        </Field>
        <Field id={`${id}-alt`} label="Image description" hint="for screen readers">
          <input id={`${id}-alt`} className="field" maxLength={200} value={alt} onChange={(e) => onAltChange(e.target.value)} />
        </Field>
      </div>
    </div>
  );
}

export function ContentEditor({
  initial,
  customised,
  canSave,
  builtinPreviews,
}: {
  initial: EditableContent;
  customised: Record<ContentSection, boolean>;
  canSave: boolean;
  builtinPreviews: Record<string, string>;
}) {
  const router = useRouter();
  const [draft, setDraft] = useState<Draft>(() => toDraft(initial));
  const baseline = useRef(JSON.stringify(fromDraft(toDraft(initial))));
  const [result, setResult] = useState<ActionResult | null>(null);
  const [pending, startTransition] = useTransition();
  const announceRef = useRef<HTMLParagraphElement>(null);

  // When the server sends fresh content (after save / restore), reset the form to it.
  useEffect(() => {
    setDraft(toDraft(initial));
    baseline.current = JSON.stringify(fromDraft(toDraft(initial)));
  }, [initial]);

  const dirty = useMemo(() => JSON.stringify(fromDraft(draft)) !== baseline.current, [draft]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const setService = (i: number, patch: Partial<ServiceDraft>) =>
    setDraft((d) => ({ ...d, services: d.services.map((s, idx) => (idx === i ? { ...s, ...patch } : s)) }));
  const setGroup = (i: number, patch: Partial<GroupDraft>) =>
    setDraft((d) => ({ ...d, techStack: d.techStack.map((g, idx) => (idx === i ? { ...g, ...patch } : g)) }));
  const setCase = (i: number, patch: Partial<CaseDraft>) =>
    setDraft((d) => ({ ...d, caseStudies: d.caseStudies.map((c, idx) => (idx === i ? { ...c, ...patch } : c)) }));
  const setDemo = (i: number, patch: Partial<DemoDraft>) =>
    setDraft((d) => ({ ...d, demos: d.demos.map((c, idx) => (idx === i ? { ...c, ...patch } : c)) }));
  const setPricing = (patch: Partial<Draft['pricing']>) => setDraft((d) => ({ ...d, pricing: { ...d.pricing, ...patch } }));

  function finish(r: ActionResult) {
    setResult(r);
    if (r.ok) router.refresh();
    requestAnimationFrame(() => announceRef.current?.focus());
  }

  function save() {
    setResult(null);
    startTransition(async () => finish(await saveContentAction(fromDraft(draft))));
  }

  function reset(name: ContentSection, label: string) {
    if (!window.confirm(`Restore the default ${label}? Your saved ${label} will be deleted.`)) return;
    setResult(null);
    startTransition(async () => finish(await resetSectionAction(name)));
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      {/* ---------------- Services ---------------- */}
      <SectionCard
        title="Services"
        intro="Each card in the Services section. Prices and timelines also appear in the Pricing table."
        customised={customised.services}
        onReset={() => reset('services', 'services')}
        busy={pending}
      >
        <ol className="mt-5 space-y-5">
          {draft.services.map((s, i) => {
            const p = `svc-${s.key}`;
            return (
              <li key={s.key} className="panel p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="mono-label text-muted">Service {String(i + 1).padStart(2, '0')}</p>
                  <div className="flex gap-2">
                    <button type="button" className={smallBtn} disabled={i === 0} onClick={() => setDraft((d) => ({ ...d, services: move(d.services, i, -1) }))} aria-label={`Move service ${i + 1} up`}>
                      ↑ Up
                    </button>
                    <button
                      type="button"
                      className={smallBtn}
                      disabled={i === draft.services.length - 1}
                      onClick={() => setDraft((d) => ({ ...d, services: move(d.services, i, 1) }))}
                      aria-label={`Move service ${i + 1} down`}
                    >
                      ↓ Down
                    </button>
                    <button
                      type="button"
                      className={`${smallBtn} hover:!border-red hover:!text-red-hover`}
                      disabled={draft.services.length <= 1}
                      onClick={() => {
                        if (window.confirm(`Remove “${s.title || 'this service'}”?`)) setDraft((d) => ({ ...d, services: d.services.filter((_, idx) => idx !== i) }));
                      }}
                    >
                      Remove
                    </button>
                  </div>
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_2fr]">
                  <Field id={`${p}-label`} label="Tag" hint="short, e.g. B2B SaaS">
                    <input id={`${p}-label`} className="field" maxLength={40} value={s.label} onChange={(e) => setService(i, { label: e.target.value })} />
                  </Field>
                  <Field id={`${p}-title`} label="Title" hint="required">
                    <input id={`${p}-title`} className="field" required maxLength={120} value={s.title} onChange={(e) => setService(i, { title: e.target.value })} />
                  </Field>
                </div>
                <div className="mt-4">
                  <Field id={`${p}-for`} label="Who it’s for">
                    <input id={`${p}-for`} className="field" maxLength={300} value={s.forWho} onChange={(e) => setService(i, { forWho: e.target.value })} />
                  </Field>
                </div>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <Field id={`${p}-out`} label="What you get" hint="one per line">
                    <textarea id={`${p}-out`} className="field resize-y" rows={4} value={s.outcomes} onChange={(e) => setService(i, { outcomes: e.target.value })} />
                  </Field>
                  <Field id={`${p}-del`} label="Deliverables" hint="one per line">
                    <textarea id={`${p}-del`} className="field resize-y" rows={4} value={s.deliverables} onChange={(e) => setService(i, { deliverables: e.target.value })} />
                  </Field>
                </div>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <Field id={`${p}-price`} label="Projects from" hint="empty = “quoted after a call”">
                    <input id={`${p}-price`} className="field" maxLength={80} placeholder="e.g. $1,500" value={s.priceFrom} onChange={(e) => setService(i, { priceFrom: e.target.value })} />
                  </Field>
                  <Field id={`${p}-time`} label="Timeline" hint="optional">
                    <input id={`${p}-time`} className="field" maxLength={80} placeholder="e.g. 2–4 weeks" value={s.timeline} onChange={(e) => setService(i, { timeline: e.target.value })} />
                  </Field>
                </div>
              </li>
            );
          })}
        </ol>
        <button
          type="button"
          className={`${smallBtn} mt-4`}
          disabled={draft.services.length >= 12}
          onClick={() =>
            setDraft((d) => ({
              ...d,
              services: [...d.services, { key: nextKey++, id: '', label: '', title: '', forWho: '', outcomes: '', deliverables: '', priceFrom: '', timeline: '' }],
            }))
          }
        >
          + Add service
        </button>
      </SectionCard>

      {/* ---------------- Client work ---------------- */}
      <SectionCard
        title="Client work"
        intro="Case studies for real clients. Results are only shown when filled in; include a number if you can."
        customised={customised.caseStudies}
        onReset={() => reset('caseStudies', 'client work')}
        busy={pending}
      >
        <ol className="mt-5 space-y-5">
          {draft.caseStudies.map((c, i) => {
            const p = `case-${c.key}`;
            return (
              <li key={c.key} className="panel p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="mono-label text-muted">
                    Case {String(i + 1).padStart(2, '0')}
                    {c.client ? ` · ${c.client}` : ''}
                  </p>
                  <ItemControls
                    index={i}
                    count={draft.caseStudies.length}
                    name={`“${c.client || `case ${i + 1}`}”`}
                    onMove={(dir) => setDraft((d) => ({ ...d, caseStudies: move(d.caseStudies, i, dir) }))}
                    onRemove={() => setDraft((d) => ({ ...d, caseStudies: d.caseStudies.filter((_, idx) => idx !== i) }))}
                  />
                </div>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <Field id={`${p}-client`} label="Client" hint="required">
                    <input id={`${p}-client`} className="field" required maxLength={120} value={c.client} onChange={(e) => setCase(i, { client: e.target.value })} />
                  </Field>
                  <Field id={`${p}-type`} label="Client type" hint="e.g. Fitness studio">
                    <input id={`${p}-type`} className="field" maxLength={60} value={c.clientType} onChange={(e) => setCase(i, { clientType: e.target.value })} />
                  </Field>
                </div>
                <div className="mt-4">
                  <Field id={`${p}-title`} label="Headline" hint="required">
                    <input id={`${p}-title`} className="field" required maxLength={200} value={c.title} onChange={(e) => setCase(i, { title: e.target.value })} />
                  </Field>
                </div>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <Field id={`${p}-problem`} label="Problem">
                    <textarea id={`${p}-problem`} className="field resize-y" rows={4} maxLength={1000} value={c.problem} onChange={(e) => setCase(i, { problem: e.target.value })} />
                  </Field>
                  <Field id={`${p}-solution`} label="Solution">
                    <textarea id={`${p}-solution`} className="field resize-y" rows={4} maxLength={1000} value={c.solution} onChange={(e) => setCase(i, { solution: e.target.value })} />
                  </Field>
                </div>
                <div className="mt-4">
                  <Field id={`${p}-result`} label="Result" hint="optional, with a number">
                    <input
                      id={`${p}-result`}
                      className="field"
                      maxLength={200}
                      placeholder="e.g. Mobile load time 4.1s → 1.3s"
                      value={c.result}
                      onChange={(e) => setCase(i, { result: e.target.value })}
                    />
                  </Field>
                </div>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <Field id={`${p}-stack`} label="Tech stack" hint="comma separated">
                    <input id={`${p}-stack`} className="field" placeholder="React, Next.js, Vercel" value={c.stack} onChange={(e) => setCase(i, { stack: e.target.value })} />
                  </Field>
                  <Field id={`${p}-link`} label="Live site" hint="optional">
                    <input id={`${p}-link`} className="field" type="url" placeholder="https://…" value={c.link} onChange={(e) => setCase(i, { link: e.target.value })} />
                  </Field>
                </div>
                <div className="mt-5">
                  <p className={labelCls}>Screenshot</p>
                  <ImagePicker
                    id={p}
                    value={c.image}
                    alt={c.imageAlt}
                    previews={builtinPreviews}
                    onChange={(v) => setCase(i, { image: v })}
                    onAltChange={(v) => setCase(i, { imageAlt: v })}
                  />
                </div>
              </li>
            );
          })}
        </ol>
        <button
          type="button"
          className={`${smallBtn} mt-4`}
          disabled={draft.caseStudies.length >= 20}
          onClick={() =>
            setDraft((d) => ({
              ...d,
              caseStudies: [
                ...d.caseStudies,
                { key: nextKey++, slug: '', client: '', clientType: '', title: '', problem: '', solution: '', result: '', stack: '', link: '', image: '', imageAlt: '' },
              ],
            }))
          }
        >
          + Add client project
        </button>
      </SectionCard>

      {/* ---------------- Demos ---------------- */}
      <SectionCard
        title="Demos"
        intro="Side builds, shown with a DEMO badge (never as client work). A demo without a link is hidden on the site."
        customised={customised.demos}
        onReset={() => reset('demos', 'demos')}
        busy={pending}
      >
        <ol className="mt-5 space-y-4">
          {draft.demos.map((x, i) => {
            const p = `demo-${x.key}`;
            return (
              <li key={x.key} className="panel p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="mono-label text-muted">
                    Demo {String(i + 1).padStart(2, '0')}
                    {!x.link.trim() ? <span className="ml-2 text-red-hover">hidden: no link</span> : null}
                  </p>
                  <ItemControls
                    index={i}
                    count={draft.demos.length}
                    name={`“${x.title || `demo ${i + 1}`}”`}
                    onMove={(dir) => setDraft((d) => ({ ...d, demos: move(d.demos, i, dir) }))}
                    onRemove={() => setDraft((d) => ({ ...d, demos: d.demos.filter((_, idx) => idx !== i) }))}
                  />
                </div>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <Field id={`${p}-title`} label="Title" hint="required">
                    <input id={`${p}-title`} className="field" required maxLength={120} value={x.title} onChange={(e) => setDemo(i, { title: e.target.value })} />
                  </Field>
                  <Field id={`${p}-link`} label="Link">
                    <input id={`${p}-link`} className="field" type="url" placeholder="https://…" value={x.link} onChange={(e) => setDemo(i, { link: e.target.value })} />
                  </Field>
                </div>
                <div className="mt-4 grid gap-4 sm:grid-cols-[2fr_1fr]">
                  <Field id={`${p}-desc`} label="Description">
                    <input id={`${p}-desc`} className="field" maxLength={400} value={x.description} onChange={(e) => setDemo(i, { description: e.target.value })} />
                  </Field>
                  <Field id={`${p}-stack`} label="Tech stack" hint="comma separated">
                    <input id={`${p}-stack`} className="field" value={x.stack} onChange={(e) => setDemo(i, { stack: e.target.value })} />
                  </Field>
                </div>
              </li>
            );
          })}
        </ol>
        <button
          type="button"
          className={`${smallBtn} mt-4`}
          disabled={draft.demos.length >= 30}
          onClick={() => setDraft((d) => ({ ...d, demos: [...d.demos, { key: nextKey++, title: '', description: '', stack: '', link: '' }] }))}
        >
          + Add demo
        </button>
      </SectionCard>

      {/* ---------------- Skills ---------------- */}
      <SectionCard
        title="Skills"
        intro="The Tech stack section: groups of skills. They also scroll in the marquee."
        customised={customised.techStack}
        onReset={() => reset('techStack', 'skills')}
        busy={pending}
      >
        <ol className="mt-5 space-y-3">
          {draft.techStack.map((g, i) => {
            const p = `grp-${g.key}`;
            return (
              <li key={g.key} className="panel grid gap-4 p-5 sm:grid-cols-[1fr_2.5fr_auto] sm:items-end">
                <Field id={`${p}-name`} label="Group">
                  <input id={`${p}-name`} className="field" maxLength={40} placeholder="e.g. Front end" value={g.group} onChange={(e) => setGroup(i, { group: e.target.value })} />
                </Field>
                <Field id={`${p}-items`} label="Skills" hint="comma separated">
                  <input id={`${p}-items`} className="field" placeholder="React, Next.js, TypeScript" value={g.items} onChange={(e) => setGroup(i, { items: e.target.value })} />
                </Field>
                <div className="flex gap-2">
                  <button type="button" className={smallBtn} disabled={i === 0} onClick={() => setDraft((d) => ({ ...d, techStack: move(d.techStack, i, -1) }))} aria-label={`Move group ${i + 1} up`}>
                    ↑
                  </button>
                  <button
                    type="button"
                    className={smallBtn}
                    disabled={i === draft.techStack.length - 1}
                    onClick={() => setDraft((d) => ({ ...d, techStack: move(d.techStack, i, 1) }))}
                    aria-label={`Move group ${i + 1} down`}
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    className={`${smallBtn} hover:!border-red hover:!text-red-hover`}
                    disabled={draft.techStack.length <= 1}
                    onClick={() => setDraft((d) => ({ ...d, techStack: d.techStack.filter((_, idx) => idx !== i) }))}
                    aria-label={`Remove group ${g.group || i + 1}`}
                  >
                    ✕
                  </button>
                </div>
              </li>
            );
          })}
        </ol>
        <button
          type="button"
          className={`${smallBtn} mt-4`}
          disabled={draft.techStack.length >= 10}
          onClick={() => setDraft((d) => ({ ...d, techStack: [...d.techStack, { key: nextKey++, group: '', items: '' }] }))}
        >
          + Add skill group
        </button>
      </SectionCard>

      {/* ---------------- Pricing ---------------- */}
      <SectionCard
        title="Pricing"
        intro="Text around the pricing table. The prices themselves are set on each service above."
        customised={customised.pricing}
        onReset={() => reset('pricing', 'pricing')}
        busy={pending}
      >
        <div className="panel mt-5 space-y-4 p-5 sm:p-6">
          <Field id="pr-intro" label="Intro">
            <textarea id="pr-intro" className="field resize-y" rows={2} maxLength={400} value={draft.pricing.intro} onChange={(e) => setPricing({ intro: e.target.value })} />
          </Field>
          <Field id="pr-fallback" label="Shown when a service has no price" hint="required">
            <input id="pr-fallback" className="field" required maxLength={80} value={draft.pricing.fallback} onChange={(e) => setPricing({ fallback: e.target.value })} />
          </Field>
          <Field id="pr-factors" label="What changes the price" hint="one per line">
            <textarea id="pr-factors" className="field resize-y" rows={5} value={draft.pricing.factors} onChange={(e) => setPricing({ factors: e.target.value })} />
          </Field>
        </div>
        {draft.services.length ? (
          <div className="panel mt-4 p-5 sm:p-6">
            <p className="mono-label text-muted">Prices per service</p>
            <ul className="mt-4 space-y-3">
              {draft.services.map((s, i) => (
                <li key={s.key} className="grid gap-3 sm:grid-cols-[1.4fr_1fr_1fr] sm:items-end">
                  <p className="text-[15px] text-fg sm:pb-3">{s.title || `Service ${i + 1}`}</p>
                  <div>
                    <label htmlFor={`pp-${s.key}`} className="sr-only">
                      Projects from, {s.title || `service ${i + 1}`}
                    </label>
                    <input id={`pp-${s.key}`} className="field" maxLength={80} placeholder="Projects from, e.g. $1,500" value={s.priceFrom} onChange={(e) => setService(i, { priceFrom: e.target.value })} />
                  </div>
                  <div>
                    <label htmlFor={`pt-${s.key}`} className="sr-only">
                      Timeline, {s.title || `service ${i + 1}`}
                    </label>
                    <input id={`pt-${s.key}`} className="field" maxLength={80} placeholder="Timeline, e.g. 2–4 weeks" value={s.timeline} onChange={(e) => setService(i, { timeline: e.target.value })} />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </SectionCard>

      {/* ---------------- Save bar ---------------- */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-bg/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1000px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-10">
          <p
            ref={announceRef}
            tabIndex={-1}
            role="status"
            aria-live="polite"
            className={`font-mono text-[13px] outline-none ${result && !result.ok ? 'text-red-hover' : 'text-soft'}`}
          >
            {pending ? 'Saving…' : result && !result.ok ? result.error : dirty ? 'Unsaved changes' : result?.ok ? result.message : 'All changes saved'}
          </p>
          <button
            type="submit"
            disabled={!canSave || pending || !dirty}
            className="min-h-[44px] bg-red px-6 font-mono text-[13px] uppercase tracking-[0.12em] text-bg hover:bg-red-hover disabled:opacity-40"
          >
            {pending ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </div>
    </form>
  );
}
