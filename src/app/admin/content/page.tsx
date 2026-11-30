import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { SESSION_COOKIE, verifySessionToken } from '@/lib/auth';
import { getPool } from '@/lib/db';
import { defaultContent, readOverrides, type ContentSection, type EditableContent } from '@/lib/content';
import { isFilled, site } from '@/content/site';
import { ContentEditor } from './ContentEditor';

export const dynamic = 'force-dynamic';

/** "TODO: e.g. $2,000" placeholders from site.ts become empty fields (the hint is shown as a placeholder instead). */
const blankTodo = (v: string) => (isFilled(v) ? v : '');

export default async function AdminContent() {
  if (!(await verifySessionToken(cookies().get(SESSION_COOKIE)?.value))) redirect('/admin/login');

  const defaults = defaultContent();
  const dbConfigured = Boolean(getPool());
  let overrides: Awaited<ReturnType<typeof readOverrides>> = {};
  let loadError: string | null = null;
  try {
    overrides = await readOverrides();
  } catch (err) {
    loadError = err instanceof Error ? err.message : 'Could not read saved content.';
  }

  const content: EditableContent = {
    services: (overrides.services ?? defaults.services).map((s) => ({
      ...s,
      priceFrom: blankTodo(s.priceFrom),
      timeline: blankTodo(s.timeline),
    })),
    caseStudies: (overrides.caseStudies ?? defaults.caseStudies).map((c) => ({
      ...c,
      result: blankTodo(c.result),
      stack: c.stack.filter(isFilled),
    })),
    demos: (overrides.demos ?? defaults.demos).map((d) => ({ ...d, link: blankTodo(d.link), stack: d.stack.filter(isFilled) })),
    techStack: overrides.techStack ?? defaults.techStack,
    pricing: overrides.pricing ?? defaults.pricing,
  };
  // Preview URLs for the screenshots bundled with the code.
  const builtinPreviews = Object.fromEntries(site.caseStudies.filter((c) => c.image).map((c) => [`builtin:${c.slug}`, c.image!.src.src]));
  const customised: Record<ContentSection, boolean> = {
    services: Boolean(overrides.services),
    caseStudies: Boolean(overrides.caseStudies),
    demos: Boolean(overrides.demos),
    techStack: Boolean(overrides.techStack),
    pricing: Boolean(overrides.pricing),
  };

  return (
    <div className="mx-auto max-w-[1000px] px-4 pb-32 pt-8 sm:px-6 lg:px-10">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
        <div>
          <p className="mono-label text-muted">
            <span className="text-red">&gt; </span>cbm admin
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold">Content</h1>
        </div>
        <nav aria-label="Admin" className="flex items-center gap-2">
          <Link href="/admin" className="inline-flex min-h-[40px] items-center border border-line px-3.5 font-mono text-[12px] uppercase tracking-[0.12em] text-soft hover:text-fg">
            Visitors
          </Link>
          <Link href="/" className="inline-flex min-h-[40px] items-center border border-line px-3.5 font-mono text-[12px] uppercase tracking-[0.12em] text-soft hover:text-fg">
            Site
          </Link>
          <form action="/api/admin/logout" method="POST">
            <button className="min-h-[40px] border border-line px-3.5 font-mono text-[12px] uppercase tracking-[0.12em] text-soft hover:border-red hover:text-red-hover">
              Log out
            </button>
          </form>
        </nav>
      </header>

      {!dbConfigured ? (
        <p role="alert" className="panel mt-8 p-5 text-soft">
          The database isn’t configured, so changes can’t be saved. Set the MYSQL_* variables.
        </p>
      ) : loadError ? (
        <p role="alert" className="panel mt-8 p-5 font-mono text-sm text-red-hover">
          Database error: {loadError}. Run db/schema.sql (it adds the site_content table).
        </p>
      ) : null}

      <p className="mt-6 max-w-[65ch] text-[15px] text-soft">
        Edit services, client work, demos, skills and pricing. Saving updates the live site within a few seconds. Sections you haven’t changed
        use the defaults from <code className="font-mono text-[13px] text-fg">src/content/site.ts</code>.
        {overrides.updatedAt ? (
          <span className="mt-1 block font-mono text-[12px] text-muted">Last saved {new Date(overrides.updatedAt).toUTCString()}</span>
        ) : null}
      </p>

      <ContentEditor initial={content} customised={customised} canSave={dbConfigured && !loadError} builtinPreviews={builtinPreviews} />
    </div>
  );
}
