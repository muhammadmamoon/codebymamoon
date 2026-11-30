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
type Draft = { services: ServiceDraft[]; techStack: GroupDraft[]; pricing: { intro: string; fallback: string; factors: string } };

const lines = (s: string) => s.split('\n').map((x) => x.trim()).filter(Boolean);
const commas = (s: string) => s.split(/[,\n]/).map((x) => x.trim()).filter(Boolean);

let nextKey = 1;
function toDraft(c: EditableContent): Draft {
  return {
    services: c.services.map((s) => ({
      key: nextKey++,
      id: s.id,
      label: s.label,
      title: s.title,
      forWho: s.forWho,
      outcomes: s.outcomes.join('\n'),
      deliverables: s.deliverables.join('\n'),
      priceFrom: s.priceFrom,
      timeline: s.timeline,
    })),
    techStack: c.techStack.map((g) => ({ key: nextKey++, group: g.group, items: g.items.join(', ') })),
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

export function ContentEditor({
  initial,
  customised,
  canSave,
}: {
  initial: EditableContent;
  customised: Record<ContentSection, boolean>;
  canSave: boolean;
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
