import { record, shouldSkip, type TrackInput } from '@/lib/analytics';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Receives page views / click events from navigator.sendBeacon. Always answers 204 so it never affects the page. */
export async function POST(request: Request) {
  try {
    if (shouldSkip(request.headers)) return new Response(null, { status: 204 });
    const text = await request.text();
    if (text.length > 2000) return new Response(null, { status: 204 });
    const body = JSON.parse(text) as Partial<TrackInput>;
    if ((body.type === 'pageview' || body.type === 'event') && typeof body.path === 'string' && body.path.startsWith('/') && !body.path.startsWith('/admin')) {
      await record(body as TrackInput, request.headers);
    }
  } catch (err) {
    console.error('[track]', err instanceof Error ? err.message : err);
  }
  return new Response(null, { status: 204 });
}
