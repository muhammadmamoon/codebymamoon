# CodeByMamoon

Studio site for [codebymamoon.com](https://codebymamoon.com). Next.js 14 (App Router), Tailwind CSS, statically rendered.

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
4. Set `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_USER`, `MYSQL_PASSWORD`, `MYSQL_DATABASE` in `.env` and in Vercel.

Submissions land in the `contact_submissions` table. Without credentials the form shows an error asking people to email instead.

## SEO routes

`/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/opengraph-image` and JSON-LD are all generated from `site.ts`.
