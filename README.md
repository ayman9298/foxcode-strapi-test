# Foxcode website — Strapi CMS template (test build)

This is the foxcod.com home page rebuilt as a **Next.js 16 website driven by Strapi 5**, in Arabic (RTL) and English.
All text, images, videos, links, SEO tags and the order of the sections are edited in Strapi. Publishing in Strapi updates the live site within seconds.

```
fx/
├── cms/      Strapi 5 + Postgres: content model, seed import, API token, revalidation webhook
├── web/      Next.js 16 (App Router, Cache Components, Tailwind 4): the website template
├── docker-compose.yml   Postgres + CMS + website
└── PROCESS.md           How this was built, timings, test results, gaps
```

## Run it locally (about 5 minutes)

Requirements: Node 22, Postgres 16 (or use `docker compose up -d db`).

```bash
# 1. CMS
cd cms
cp .env.example .env            # fill the 6 secrets: openssl rand -base64 16
npm ci
npm run build
SEED_ON_BOOT=true npm run start # first boot imports AR+EN content + 73 media files, creates the API token
# → creates seed/.frontend-token. Create your admin at http://localhost:1337/admin

# 2. Website
cd ../web
cp .env.example .env.local      # paste seed/.frontend-token into STRAPI_API_TOKEN
npm ci
npm run build && npm run start  # http://localhost:3000  (redirects to /ar or /en by browser language)
```

## How editing works

| In Strapi | What happens on the site |
|---|---|
| **Home page** (single type, AR + EN) | 12 section types in a dynamic zone. Add, remove, reorder or duplicate sections. |
| **Global settings** | Logo, header button, footer, contact details, socials, default SEO |
| **Lead** | Every contact-form submission (server-validated, honeypot spam check) |
| Click **Publish** | A webhook calls `web/api/revalidate` and the next page view shows the change |

Text conventions in title fields: `*word*` = brand-blue highlight, `**word**` = bold, new line = line break.
List fields (tags, steps, budget options) take one item per line.

## Section library (reusable for the next project)

`hero` · `about` (stats + avatar marquee + video) · `portfolio` · `expertise` · `key-services` · `solutions` · `process` · `feature-split` (phone / globe variants) · `industries` · `clients` (marquee) · `faq` · `contact` (form → Strapi)

To add a section: define it in `cms/scripts/gen-schema.mjs` → `node scripts/gen-schema.mjs` → add it to `cms/src/api/home-page/middlewares/populate.ts` → add a React component and a `case` in `web/src/components/sections.tsx` and a type in `web/src/lib/types.ts`.

## Production notes

- **Security:** the Strapi REST API is private. The site uses a read-only token with 3 permissions: read home page, read global settings, create lead. Leads can't be listed with it. The webhook is protected by a shared secret checked in constant time.
- **Caching:** pages are prerendered (`'use cache'` + `cacheTag('cms')`). Publishing expires the tag, and there's a 1-hour safety refresh.
- **Media:** Strapi files are served through the site at `/uploads/*`, so images get Next's AVIF/WebP optimisation. For production, add an S3/R2/Cloudinary upload provider to Strapi.
- **SEO:** per-locale title, description, OG image, canonical, `hreflang` alternates, `sitemap.xml`, `robots.txt`, JSON-LD Organization. Set `NOINDEX=true` on staging.
- **Docker:** `docker compose up -d` (see the comments in the file). The website image builds with `output: 'standalone'`.
