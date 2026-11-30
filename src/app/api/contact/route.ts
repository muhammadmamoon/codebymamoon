import { NextResponse } from 'next/server';
import { saveContactSubmission } from '@/lib/db';
import { recordServerEvent } from '@/lib/analytics';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type Result = { ok: true } | { ok: false; error: string; status: number };

function clean(value: FormDataEntryValue | null, max: number) {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

async function handle(form: FormData, headers: Headers): Promise<Result> {
  // Honeypot: real people never see or fill this field. Pretend success for bots.
  if (clean(form.get('company_website'), 200)) return { ok: true };

  const name = clean(form.get('name'), 120);
  const email = clean(form.get('email'), 254);
  const phone = clean(form.get('phone'), 40);
  const message = clean(form.get('message'), 5000);

  if (!name) return { ok: false, status: 400, error: 'Please add your name.' };
  if (!EMAIL_RE.test(email)) return { ok: false, status: 400, error: 'Please add a valid email address.' };
  if (message.length < 10) return { ok: false, status: 400, error: 'Please write a little more about your project.' };

  try {
    await saveContactSubmission({ name, email, phone: phone || null, message, page: '/' });
    await recordServerEvent('contact_form', headers);
    return { ok: true };
  } catch (err) {
    const reason = err instanceof Error ? err.message : String(err);
    console.error(
      '[contact] could not save submission:',
      reason === 'DATABASE_NOT_CONFIGURED'
        ? 'MySQL is not configured. Set MYSQL_HOST, MYSQL_USER, MYSQL_PASSWORD and MYSQL_DATABASE in .env (or in Vercel) and restart the server.'
        : reason,
    );
    return {
      ok: false,
      status: 503,
      error: 'Sorry, the form isn’t working right now. Please email ceo@codebymamoon.com instead.',
    };
  }
}

export async function POST(request: Request) {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid form data.' }, { status: 400 });
  }

  const result = await handle(form, request.headers);
  const wantsJson = request.headers.get('accept')?.includes('application/json');

  if (wantsJson) {
    return result.ok
      ? NextResponse.json({ ok: true })
      : NextResponse.json({ ok: false, error: result.error }, { status: result.status });
  }

  // No-JS fallback: plain HTML form post → redirect to a status page.
  return NextResponse.redirect(new URL(result.ok ? '/contact/sent' : '/contact/error', request.url), 303);
}
