'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { cookies } from 'next/headers';
import { SESSION_COOKIE, verifySessionToken } from '@/lib/auth';
import { CONTENT_SECTIONS, CONTENT_TAG, cleanContent, resetSection, saveSection, type ContentSection } from '@/lib/content';

export type ActionResult = { ok: true; message: string } | { ok: false; error: string };

async function authorised() {
  return verifySessionToken(cookies().get(SESSION_COOKIE)?.value);
}

function refreshSite() {
  revalidateTag(CONTENT_TAG);
  revalidatePath('/');
  revalidatePath('/llms.txt');
}

function dbError(err: unknown): ActionResult {
  const msg = err instanceof Error ? err.message : String(err);
  if (msg === 'DATABASE_NOT_CONFIGURED') return { ok: false, error: 'The database isn’t configured (MYSQL_* variables).' };
  console.error('[admin/content]', msg);
  return { ok: false, error: `Database error: ${msg}. Check that db/schema.sql has been run (table site_content).` };
}

/** Validates and saves services, skills and pricing, then regenerates the public page. */
export async function saveContentAction(input: unknown): Promise<ActionResult> {
  if (!(await authorised())) return { ok: false, error: 'Your session has expired. Sign in again.' };
  let clean;
  try {
    clean = cleanContent(input);
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Invalid content.' };
  }
  try {
    for (const name of CONTENT_SECTIONS) await saveSection(name, clean[name]);
  } catch (err) {
    return dbError(err);
  }
  refreshSite();
  return { ok: true, message: 'Saved. The live site is updated.' };
}

/** Deletes the saved version of one section so the site uses the default from src/content/site.ts again. */
export async function resetSectionAction(name: ContentSection): Promise<ActionResult> {
  if (!(await authorised())) return { ok: false, error: 'Your session has expired. Sign in again.' };
  if (!CONTENT_SECTIONS.includes(name)) return { ok: false, error: 'Unknown section.' };
  try {
    await resetSection(name);
  } catch (err) {
    return dbError(err);
  }
  refreshSite();
  return { ok: true, message: 'Restored the default. The live site is updated.' };
}
