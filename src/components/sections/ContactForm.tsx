'use client';

import { useState, type FormEvent } from 'react';

/** Formspree endpoint: messages are emailed to you by Formspree. */
const FORM_ENDPOINT = 'https://formspree.io/f/xrgvvzon';

type State = { kind: 'idle' } | { kind: 'sending' } | { kind: 'sent' } | { kind: 'error'; message: string };

/**
 * Posts to Formspree. Without JS it is a plain HTML form post (Formspree shows its own thank-you page);
 * with JS it submits in place and shows the status inline. After a successful send, a copy is also
 * beaconed to /api/contact so it appears in the MySQL admin panel when the database is configured.
 */
export function ContactForm({ fallbackEmail }: { fallbackEmail: string }) {
  const [state, setState] = useState<State>({ kind: 'idle' });

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setState({ kind: 'sending' });
    try {
      const res = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; errors?: { message?: string }[] };
      if (res.ok) {
        saveCopy(form);
        form.reset();
        setState({ kind: 'sent' });
      } else {
        setState({ kind: 'error', message: data.errors?.[0]?.message ?? `Something went wrong. Please email ${fallbackEmail}.` });
      }
    } catch {
      setState({ kind: 'error', message: `Network error. Please email ${fallbackEmail}.` });
    }
  }

  /** Best-effort copy for the admin panel; never blocks or fails the visitor's submission. */
  function saveCopy(form: HTMLFormElement) {
    try {
      const copy = new FormData(form);
      copy.delete('_gotcha');
      copy.delete('_subject');
      navigator.sendBeacon?.('/api/contact', copy);
    } catch {
      /* ignore */
    }
  }

  if (state.kind === 'sent') {
    return (
      <div role="status" className="panel brackets p-6 sm:p-8">
        <p className="font-display text-xl font-bold text-fg">Message sent.</p>
        <p className="mt-2 text-soft">Thanks. I’ll reply by email.</p>
        <button type="button" onClick={() => setState({ kind: 'idle' })} className="link mt-4 min-h-[44px]">
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form action={FORM_ENDPOINT} method="POST" onSubmit={onSubmit} className="panel space-y-4 p-6 sm:p-8">
      <input type="hidden" name="_subject" value="New enquiry from codebymamoon.com" />
      <p className="mono-label text-fg"><span aria-hidden className="text-red">&gt; </span>Or send a message</p>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="cf-name" className="mb-1.5 block font-mono text-[12px] uppercase tracking-[0.12em] text-soft">Name</label>
          <input id="cf-name" name="name" type="text" required maxLength={120} autoComplete="name" className="field" />
        </div>
        <div>
          <label htmlFor="cf-email" className="mb-1.5 block font-mono text-[12px] uppercase tracking-[0.12em] text-soft">Email</label>
          <input id="cf-email" name="email" type="email" required maxLength={254} autoComplete="email" className="field" />
        </div>
      </div>
      <div>
        <label htmlFor="cf-phone" className="mb-1.5 block font-mono text-[12px] uppercase tracking-[0.12em] text-soft">
          Phone or WhatsApp <span className="normal-case tracking-normal text-muted">(optional)</span>
        </label>
        <input id="cf-phone" name="phone" type="tel" maxLength={40} autoComplete="tel" className="field" />
      </div>
      <div>
        <label htmlFor="cf-message" className="mb-1.5 block font-mono text-[12px] uppercase tracking-[0.12em] text-soft">What do you need help with?</label>
        <textarea id="cf-message" name="message" required minLength={10} maxLength={5000} rows={5} className="field resize-y" />
      </div>

      {/* Formspree honeypot (_gotcha) for bots: hidden from people and screen readers. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="cf-website">Leave this empty</label>
        <input id="cf-website" name="_gotcha" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-soft">
          Only used to reply to you. See the <a href="/privacy" className="link">privacy notice</a>.
        </p>
        <button
          type="submit"
          disabled={state.kind === 'sending'}
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center border border-fg/70 px-6 font-mono text-[12px] uppercase tracking-[0.12em] text-fg transition-colors hover:border-red hover:text-red-hover disabled:opacity-60"
        >
          {state.kind === 'sending' ? 'Sending…' : 'Send message'}
        </button>
      </div>

      <p role="alert" aria-live="polite" className="min-h-0 font-mono text-sm text-red-hover">
        {state.kind === 'error' ? state.message : ''}
      </p>
    </form>
  );
}
