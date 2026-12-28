import type { MetadataRoute } from 'next';
import { locales } from '@/lib/i18n';

export default function sitemap(): MetadataRoute.Sitemap {
  const site = process.env.SITE_URL || 'http://localhost:3000';
  return locales.map((l) => ({
    url: `${site}/${l}`,
    changeFrequency: 'weekly',
    priority: 1,
    alternates: { languages: Object.fromEntries(locales.map((x) => [x, `${site}/${x}`])) },
  }));
}
