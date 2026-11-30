import { getPool } from '@/lib/db';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Serves images uploaded in the admin. IDs are random and content never changes, so it can be cached forever. */
export async function GET(_req: Request, { params }: { params: { id: string } }) {
  if (!/^[a-f0-9]{16,64}$/.test(params.id)) return new Response('Not found', { status: 404 });
  const db = getPool();
  if (!db) return new Response('Not found', { status: 404 });
  try {
    const [rows] = await db.execute('SELECT mime, bytes FROM media WHERE id = ? LIMIT 1', [params.id]);
    const row = (rows as { mime: string; bytes: Buffer }[])[0];
    if (!row) return new Response('Not found', { status: 404 });
    return new Response(new Uint8Array(row.bytes), {
      headers: {
        'Content-Type': row.mime,
        'Content-Length': String(row.bytes.length),
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (err) {
    console.error('[media]', err instanceof Error ? err.message : err);
    return new Response('Error', { status: 500 });
  }
}
