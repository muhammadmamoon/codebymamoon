import { NextResponse } from 'next/server';
import { SESSION_COOKIE, SESSION_MAX_AGE, checkPassword, createSessionToken } from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const form = await request.formData().catch(() => null);
  const password = typeof form?.get('password') === 'string' ? String(form?.get('password')) : '';

  if (!(await checkPassword(password))) {
    await new Promise((r) => setTimeout(r, 700)); // slow down guessing
    return NextResponse.redirect(new URL('/admin/login?error=1', request.url), 303);
  }

  const res = NextResponse.redirect(new URL('/admin', request.url), 303);
  res.cookies.set(SESSION_COOKIE, await createSessionToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: SESSION_MAX_AGE,
  });
  return res;
}
