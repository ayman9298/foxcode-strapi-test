# Process log: foxcod.com → Strapi CMS template

Test date: 28 Dec 2026. Built by Claude in one session, start to finish, without help.
Request received at 17:17 (Muscat time). Working build tested end to end by 17:44. Hardening and packaging finished at 17:50.

## Timeline

| Step | Clock | Time | What was done |
|---|---|---|---|
| 1. Extract | 17:18 → 17:21 | ~3 min | Read the foxcod.com copy. Found the site's own AR/EN translation data inside the page and pulled all text from it, so nothing was retyped by hand. Downloaded 73 images, videos and fonts. Extracted colours and type sizes from the CSS. |
| 2. CMS model | 17:21 → 17:27 | ~6 min | Strapi 5 + Postgres. 12 section types and 12 element types in a schema generator script. Home page (dynamic zone), Global settings, Lead. AR/EN locales. |
| 3. CMS data | 17:27 → 17:29 | ~2 min | Seed import: both languages and all media go into Strapi automatically (about 2 s per run). Also created a read-only API token, the publish webhook and a demo admin. |
| 4. Website | 17:31 → 17:41 | ~10 min | Next.js 16 template: 12 section components, header, footer, RTL, local fonts, SEO and metadata, sitemap, robots, JSON-LD, contact form, 404 and error pages. Visual check against the original at desktop and mobile, in AR and EN. Fixed one mobile overflow bug. |
| 5. End-to-end test | 17:41 → 17:44 | ~3 min | A script drove the real Strapi admin: logged in, edited the Arabic hero headline, clicked Publish. The live site showed the change on the next load. Also submitted the contact form and confirmed the lead landed in Strapi. |
| 6. Hardening | 17:44 → 17:50 | ~6 min | Lint and type checks clean. Dockerfiles and docker-compose. Production standalone server tested. Lighthouse audit, then lazy-loaded videos, which cut first load from 3.5 MB to 0.8 MB. |

**Total: about 33 minutes to a working, tested template.**

## Test results

| Check | Result |
|---|---|
| Publish in Strapi admin → live site updated | ✅ Webhook fired (`entry.publish home-page ar`). The new headline showed on the next page load. |
| Contact form → Strapi "Lead" | ✅ Stored with name, company, email, budget, locale and `leadStatus = new` |
| Form validation | ✅ Empty submit is rejected on the server and fields are highlighted. Honeypot spam trap in place. |
| Security | ✅ Public API returns 403. The site token can't list leads (404). Webhook without the secret returns 401. |
| Mobile layout (390 px) AR + EN | ✅ No horizontal overflow |
| Lighthouse, EN / AR | Accessibility 100/100 · Best practices 100/100 · SEO 100/100 · Performance 69 / 78 |

## Gaps and honest notes

- **Docker images weren't built here.** This workspace can't reach Docker Hub. The compose file passes validation, and the same production server the image runs (`node server.js`, standalone) was started and tested.
- **Mobile performance score (69–78).** Lighthouse simulates slow 4G, and under that the hero image takes 5–6 s to appear. Next fixes: convert the OTF fonts to WOFF2 and serve media from a CDN (S3/R2 upload provider). Layout shift is already 0.
- **Animations are simplified.** The original's scroll-driven effects (sticky portfolio stack, text reveals) became static layouts with hover states, count-up numbers and marquees. That's enough to judge the CMS flow, but the real project would need its motion spec built properly.
- **Not built:** Strapi live preview of drafts (Next draft mode), the Contact and Privacy pages (the test was scoped to the home page), and an email notification when a lead arrives.
- **Content copied as-is**, including a typo in an Arabic heading ("لقطاعات" should be "القطاعات"). It can be fixed in Strapi in a few seconds.

## What this says about the real project

The CMS work will transfer almost one to one. That covers the content model, the AR/EN setup, the seed import, the token and webhook, the section-renderer pattern and the form-to-Strapi flow. The reusable pieces are `cms/scripts/gen-schema.mjs`, `populate.ts`, `web/src/lib/*` and `sections.tsx`.

Design fidelity is where the time will grow. Here the design was reverse-engineered from a built site that already used Tailwind. With proper UI/UX files (ideally Figma, which is connected), exact spacing, states and motion can be read directly. Expect more time per section for pixel-accuracy and animation, and plan for review rounds with the designer.
