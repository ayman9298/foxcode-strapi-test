import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getGlobal, getHomePage } from '@/lib/strapi';
import { isLocale, locales } from '@/lib/i18n';
import { Sections } from '@/components/sections';

export async function generateMetadata({ params }: PageProps<'/[lang]'>): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const [page, g] = await Promise.all([getHomePage(lang), getGlobal(lang)]);
  const seo = page?.seo || g?.defaultSeo;
  if (!seo) return {};
  const site = process.env.SITE_URL || 'http://localhost:3000';
  return {
    title: { absolute: seo.metaTitle },
    description: seo.metaDescription,
    keywords: seo.keywords?.split(',').map((k) => k.trim()).filter(Boolean),
    robots: seo.noIndex || process.env.NOINDEX === 'true' ? { index: false, follow: false } : undefined,
    alternates: {
      canonical: `${site}/${lang}`,
      languages: Object.fromEntries(locales.map((l) => [l, `${site}/${l}`])),
    },
    openGraph: {
      title: seo.metaTitle, description: seo.metaDescription, url: `${site}/${lang}`, siteName: g?.siteName,
      locale: lang === 'ar' ? 'ar_OM' : 'en_US', type: 'website',
      images: seo.ogImage ? [{ url: seo.ogImage.url, width: seo.ogImage.width || 1200, height: seo.ogImage.height || 630 }] : undefined,
    },
    twitter: { card: 'summary_large_image', title: seo.metaTitle, description: seo.metaDescription },
  };
}

export default async function HomePage({ params }: PageProps<'/[lang]'>) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const page = await getHomePage(lang);
  if (!page) notFound();
  const g = await getGlobal(lang);
  const jsonLd = {
    '@context': 'https://schema.org', '@type': 'Organization',
    name: g?.siteName, url: process.env.SITE_URL, email: g?.workEmail, telephone: g?.phone,
    sameAs: (g?.socialLinks || []).map((l) => l.url),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <Sections sections={page.sections} locale={lang} />
    </>
  );
}
