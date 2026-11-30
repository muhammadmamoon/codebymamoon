# CodeByMamoon

Studio site for [codebymamoon.com](https://codebymamoon.com). Next.js 14 (App Router), Tailwind CSS, statically rendered.

**Rendering modes** (set before first paint by an inline script in `src/app/layout.tsx`):
- **full** — width ≥ 768px, > 4 CPU cores, motion allowed: WebGL hero (three.js), GSAP/ScrollTrigger, Lenis smooth scroll, custom cursor, boot screen. Loaded as lazy chunks.
- **lite** — phones, low-power devices, `prefers-reduced-motion`: static poster + simple fades. No WebGL/GSAP downloaded.
- No JS: plain, fully readable HTML. Append `?fx=full` or `?fx=lite` to a URL to force a mode while testing.

## Edit content

Everything on the page comes from **`src/content/site.ts`**: services, prices, case studies, demos, process, FAQ, about, contact details.

- Any value starting with `TODO:` is treated as missing. In `npm run dev` it shows as an amber dashed note; in production it is hidden or replaced with a neutral fallback.
- `testimonials: []` hides the Testimonials section. Add real quotes (with permission) to show it.
- Case-study screenshots live in `src/content/images/`.

## Run locally

```bash
npm install
cp .env.example .env      # add MySQL credentials (optional: the site works without them, only the form needs them)
npm run dev               # http://localhost:3000
npm run build && npm start
```

## Contact form → MySQL (Hostinger)

1. hPanel → Databases → MySQL Databases: create a database and user.
2. Open phpMyAdmin and run `db/schema.sql`.
3. hPanel → Databases → Remote MySQL: allow remote access (Vercel uses changing IPs, so allow any host `%`; use a strong password).
4. Set `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_USER`, `MYSQL_PASSWORD`, `MYSQL_DATABASE` in `.env` and in Vercel (plus the admin variables below).

Submissions land in the `contact_submissions` table. Without credentials the form shows an error asking people to email instead.

## Admin panel & visitor tracking

`/admin` shows visitors, page views, top pages, referrers, UTM campaigns, countries, devices, browsers, Book-a-call clicks and the latest contact messages (7 / 30 / 90 days).

- Login: the admin email and a salted PBKDF2 hash of the password are set in `src/lib/auth.ts` (the comment there shows how to change the password). Set `ADMIN_SESSION_SECRET` (32+ random characters) in `.env` and Vercel; without it the login page shows setup instructions.
- Tracking is first-party and cookieless (`src/lib/analytics.ts`): a daily-rotating hashed visitor ID, no IP addresses stored; bots, Do-Not-Track and GPC are skipped. Country comes from Vercel's `x-vercel-ip-country` header.
- Tables: `page_views` and `events` in `db/schema.sql` (re-run it — it is idempotent).
- Any element with `data-track="name"` reports a click event.

## Edit services, skills & pricing (admin)

`/admin/content` (link: **Edit content** on the dashboard) lets you add, remove, reorder and edit services, skill groups, the pricing text and each service’s price/timeline. Saving stores the section in the `site_content` table and regenerates the home page and `/llms.txt`. **Restore default** deletes the saved version so the section uses `src/content/site.ts` again. If the database is unreachable the site falls back to `site.ts`.

## SEO routes

`/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/opengraph-image` and JSON-LD are all generated from `site.ts`.
