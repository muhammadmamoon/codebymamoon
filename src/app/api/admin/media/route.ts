import { randomBytes } from 'crypto';
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { SESSION_COOKIE, verifySessionToken } from '@/lib/auth';
import { getPool } from '@/lib/db';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MAX_BYTES = 3 * 1024 * 1024; // Vercel caps request bodies at 4.5 MB
const TYPES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/avif', 'image/gif']);

/** Admin-only image upload. Stores the file in MySQL (Vercel has no persistent disk) and returns its /media URL. */
export async function POST(request: Request) {
  if (!(await verifySessionToken(cookies().get(SESSION_COOKIE)?.value))) {
    return NextResponse.json({ error: 'Your session has expired. Sign in again.' }, { status: 401 });
  }
  const db = getPool();
  if (!db) return NextResponse.json({ error: 'The database isn’t configured.' }, { status: 503 });

  const form = await request.formData().catch(() => null);
  const file = form?.get('file');
  if (!(file instanceof File)) return NextResponse.json({ error: 'No file received.' }, { status: 400 });
  if (!TYPES.has(file.type)) return NextResponse.json({ error: 'Use a PNG, JPG, WebP, AVIF or GIF image.' }, { status: 400 });
  if (file.size > MAX_BYTES) return NextResponse.json({ error: 'Image is larger than 3 MB. Resize or compress it first.' }, { status: 400 });

  const id = randomBytes(16).toString('hex');
  try {
    await db.execute('INSERT INTO media (id, mime, bytes) VALUES (?, ?, ?)', [id, file.type, Buffer.from(await file.arrayBuffer())]);
  } catch (err) {
    console.error('[admin/media]', err instanceof Error ? err.message : err);
    return NextResponse.json({ error: 'Could not save the image. Check that db/schema.sql has been run (table media).' }, { status: 500 });
  }
  return NextResponse.json({ url: `/media/${id}` });
}
