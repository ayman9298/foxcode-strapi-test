import 'server-only';
import fs from 'node:fs';
import { cacheLife, cacheTag } from 'next/cache';
import type { GlobalSettings, HomePage } from './types';
import type { Locale } from './i18n';

const STRAPI_URL = (process.env.STRAPI_URL || 'http://127.0.0.1:1337').replace(/\/$/, '');
/** Token from env, or from a file shared by the CMS container (docker-compose.hostinger.yml). */
function token(): string {
  if (process.env.STRAPI_API_TOKEN) return process.env.STRAPI_API_TOKEN;
  const f = process.env.STRAPI_TOKEN_FILE;
  try { return f ? fs.readFileSync(f, 'utf8').trim() : ''; } catch { return ''; }
}

/** All CMS reads share one tag so a single webhook call refreshes the whole site. */
export const CMS_TAG = 'cms';

export class StrapiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

async function strapiGet<T>(path: string, params: Record<string, string>): Promise<T | null> {
  const url = `${STRAPI_URL}/api/${path}?${new URLSearchParams(params)}`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token()}` },
    cache: 'no-store', // caching is handled by "use cache" below
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new StrapiError(`Strapi ${res.status} for ${path}`, res.status);
  const json = (await res.json()) as { data: T | null };
  return json.data;
}

export async function getHomePage(locale: Locale): Promise<HomePage | null> {
  'use cache';
  cacheTag(CMS_TAG, `home-page:${locale}`);
  cacheLife('hours'); // webhook revalidates instantly on publish; this is the safety net
  return strapiGet<HomePage>('home-page', { locale });
}

export async function getGlobal(locale: Locale): Promise<GlobalSettings | null> {
  'use cache';
  cacheTag(CMS_TAG, `global:${locale}`);
  cacheLife('hours');
  return strapiGet<GlobalSettings>('global', { locale });
}

export type LeadInput = {
  name: string; company: string; email: string; phone?: string;
  description: string; budget?: string; locale: string; source: string;
};

export async function createLead(data: LeadInput) {
  const res = await fetch(`${STRAPI_URL}/api/leads`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token()}` },
    body: JSON.stringify({ data }),
    cache: 'no-store',
  });
  if (!res.ok) throw new StrapiError(`Lead create failed (${res.status})`, res.status);
}
