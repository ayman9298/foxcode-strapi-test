import type { Core } from '@strapi/strapi';
import fs from 'node:fs';
import path from 'node:path';
import { sections as sectionsPopulate } from './api/home-page/middlewares/populate';

/**
 * Bootstrap tasks (idempotent):
 *  1. Ensure locales (en default, ar).
 *  2. Register the frontend revalidation webhook.
 *  3. When SEED_ON_BOOT=true and the home page is empty: import seed/content.json + media,
 *     and create a read-only API token for the frontend (written to seed/.frontend-token).
 */
export default {
  register() {},

  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    await ensureLocales(strapi);
    await ensureWebhook(strapi);
    if (process.env.SEED_ON_BOOT === 'true') {
      await seed(strapi);
      await upgradeContent(strapi);
      await ensureFrontendToken(strapi);
    }
  },
};

const SEED_DIR = path.join(process.cwd(), 'seed');
const MIME: Record<string, string> = {
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.mp4': 'video/mp4', '.webm': 'video/webm',
};

async function ensureLocales(strapi: Core.Strapi) {
  const locales = strapi.plugin('i18n').service('locales');
  const existing: { code: string }[] = await locales.find();
  if (!existing.some((l) => l.code === 'en')) await locales.create({ code: 'en', name: 'English (en)' });
  if (!existing.some((l) => l.code === 'ar')) await locales.create({ code: 'ar', name: 'Arabic (ar)' });
  await locales.setDefaultLocale({ code: 'en' });
}

async function ensureWebhook(strapi: Core.Strapi) {
  const url = process.env.FRONTEND_URL;
  if (!url) return;
  const store = strapi.get('webhookStore');
  const hooks = await store.findWebhooks();
  const target = `${url.replace(/\/$/, '')}/api/revalidate`;
  if (hooks.some((h: { url: string }) => h.url === target)) return;
  await store.createWebhook({
    name: 'Frontend revalidation',
    url: target,
    headers: { 'x-revalidate-secret': process.env.REVALIDATE_SECRET || '' },
    events: ['entry.publish', 'entry.unpublish', 'entry.update', 'entry.delete', 'media.update'],
    isEnabled: true,
  });
  strapi.log.info(`[bootstrap] webhook registered -> ${target}`);
}

// ---------- seeding ----------
const mediaCache = new Map<string, number>();

async function uploadMedia(strapi: Core.Strapi, rel: string): Promise<number> {
  if (mediaCache.has(rel)) return mediaCache.get(rel)!;
  const name = rel.replace(/^assets\//, '').replace(/\//g, '-');
  const existing = await strapi.db.query('plugin::upload.file').findOne({ where: { name } });
  if (existing) { mediaCache.set(rel, existing.id); return existing.id; }
  const filepath = path.join(SEED_DIR, 'assets', rel);
  const stat = fs.statSync(filepath);
  const ext = path.extname(rel).toLowerCase();
  const [file] = await strapi.plugin('upload').service('upload').upload({
    data: { fileInfo: { name, alternativeText: path.basename(rel, ext).replace(/[-_]/g, ' '), caption: '' } },
    files: { filepath, originalFilename: name, mimetype: MIME[ext] || 'application/octet-stream', size: stat.size },
  });
  mediaCache.set(rel, file.id);
  return file.id;
}

async function resolveMedia(strapi: Core.Strapi, v: unknown): Promise<unknown> {
  if (Array.isArray(v)) {
    const out = [];
    for (const i of v) out.push(await resolveMedia(strapi, i));
    return out;
  }
  if (v && typeof v === 'object') {
    const o = v as Record<string, unknown>;
    if (typeof o.$media === 'string') return uploadMedia(strapi, o.$media);
    const out: Record<string, unknown> = {};
    for (const [k, val] of Object.entries(o)) out[k] = await resolveMedia(strapi, val);
    return out;
  }
  return v;
}

async function upsertSingle(strapi: Core.Strapi, uid: any, byLocale: Record<string, unknown>) {
  const docs = strapi.documents(uid);
  for (const [locale, raw] of Object.entries(byLocale)) {
    const data = (await resolveMedia(strapi, raw)) as any;
    const existing = await docs.findFirst({ locale, status: 'draft' });
    if (existing) await docs.update({ documentId: existing.documentId, locale, data });
    else {
      const any = await docs.findFirst({ status: 'draft' });
      if (any) await docs.update({ documentId: any.documentId, locale, data });
      else await docs.create({ locale, data });
    }
  }
  const doc = await docs.findFirst({ status: 'draft' });
  if (doc) await docs.publish({ documentId: doc.documentId, locale: '*' });
}

async function seed(strapi: Core.Strapi) {
  const already = await strapi.documents('api::home-page.home-page').findFirst({ locale: 'en' });
  if (already && process.env.SEED_FORCE !== 'true') {
    strapi.log.info('[seed] content exists, skipping (set SEED_FORCE=true to re-import)');
    return;
  }
  const file = path.join(SEED_DIR, 'content.json');
  if (!fs.existsSync(file)) return;
  const content = JSON.parse(fs.readFileSync(file, 'utf8'));
  const t = Date.now();
  await upsertSingle(strapi, 'api::global.global', { en: content.en.global, ar: content.ar.global });
  await upsertSingle(strapi, 'api::home-page.home-page', { en: content.en.home, ar: content.ar.home });
  strapi.log.info(`[seed] imported global + home page (en, ar), ${mediaCache.size} media files in ${Date.now() - t} ms`);
}

async function ensureFrontendToken(strapi: Core.Strapi) {
  const tokenFile = process.env.FRONTEND_TOKEN_FILE || path.join(SEED_DIR, '.frontend-token');
  const svc = strapi.service('admin::api-token') as any;
  const name = 'Next.js frontend';
  if ((await svc.exists({ name })) && fs.existsSync(tokenFile)) return;
  if (await svc.exists({ name })) {
    // token exists but its file was lost (e.g. new volume): rotate it
    const old = await strapi.db.query('admin::api-token').findOne({ where: { name } });
    if (old) await svc.revoke(old.id);
  }
  fs.mkdirSync(path.dirname(tokenFile), { recursive: true });
  const token = await svc.create({
    name,
    description: 'Read home page + global settings, create leads. Used by the website server only.',
    type: 'custom',
    lifespan: null,
    permissions: ['api::home-page.home-page.find', 'api::global.global.find', 'api::lead.lead.create'],
  });
  fs.writeFileSync(tokenFile, token.accessKey);
  strapi.log.info(`[seed] API token created -> ${tokenFile}`);
}

// ---------- content upgrades: fill NEW fields on existing content, never overwrite edits ----------
const isMedia = (v: any) => v && typeof v === 'object' && 'mime' in v && 'url' in v;
function toInput(v: any): any {
  if (Array.isArray(v)) return v.every(isMedia) && v.length ? v.map((m) => m.id) : v.map(toInput);
  if (isMedia(v)) return v.id;
  if (v && typeof v === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, x] of Object.entries(v)) {
      if (['documentId', 'createdAt', 'updatedAt', 'publishedAt', 'locale', 'localizations', 'createdBy', 'updatedBy'].includes(k)) continue;
      out[k] = toInput(x);
    }
    return out;
  }
  return v;
}
const empty = (v: any) => v === null || v === undefined || v === '' || (Array.isArray(v) && v.length === 0);

async function upgradeContent(strapi: Core.Strapi) {
  const file = path.join(SEED_DIR, 'content.json');
  if (!fs.existsSync(file)) return;
  const content = JSON.parse(fs.readFileSync(file, 'utf8'));
  for (const locale of ['en', 'ar']) {
    const seedHome = content[locale].home;
    const home: any = await strapi.documents('api::home-page.home-page').findFirst({ locale, status: 'draft', populate: { seo: { populate: { ogImage: true } }, sections: sectionsPopulate } as any });
    if (home) {
      let changed = false;
      for (const s of home.sections || []) {
        const twin = seedHome.sections.find((x: any) => x.__component === s.__component);
        if (!twin) continue;
        if (s.__component === 'sections.hero' && empty(s.videoUrl) && twin.videoUrl) { s.videoUrl = twin.videoUrl; changed = true; }
        if (s.__component === 'sections.expertise' && empty(s.overlayVideo) && twin.overlayVideo) { s.overlayVideo = { id: await resolveMedia(strapi, twin.overlayVideo), mime: 'x', url: 'x' }; changed = true; }
        if (s.__component === 'sections.portfolio') {
          for (const [i, pr] of (s.projects || []).entries()) {
            const tp = twin.projects[i]; if (!tp) continue;
            if (empty(pr.bgColor)) { pr.bgColor = tp.bgColor; changed = true; }
            if (empty(pr.layers)) {
              // first upgrade: add the mockup layers and the matching layout preset
              pr.layers = [];
              for (const m of tp.layers) pr.layers.push({ id: await resolveMedia(strapi, m), mime: 'x', url: 'x' });
              pr.layout = tp.layout; changed = true;
            }
          }
        }
      }
      if (changed) {
        const { id, ...rest } = toInput(home);
        await strapi.documents('api::home-page.home-page').update({ documentId: home.documentId, locale, data: rest });
        await strapi.documents('api::home-page.home-page').publish({ documentId: home.documentId, locale });
        strapi.log.info(`[upgrade] home page (${locale}) got new animation fields`);
      }
    }
    const g: any = await strapi.documents('api::global.global').findFirst({ locale, status: 'draft' });
    if (g) {
      const sg = content[locale].global; const data: Record<string, unknown> = {};
      for (const k of ['cookieTitle', 'cookieText', 'cookieAgreement', 'cookiePrivacyLabel', 'cookieAccept', 'cookieDecline']) if (empty(g[k]) && sg[k]) data[k] = sg[k];
      if (Object.keys(data).length) {
        await strapi.documents('api::global.global').update({ documentId: g.documentId, locale, data });
        await strapi.documents('api::global.global').publish({ documentId: g.documentId, locale });
        strapi.log.info(`[upgrade] global (${locale}) got cookie banner text`);
      }
    }
  }
}
