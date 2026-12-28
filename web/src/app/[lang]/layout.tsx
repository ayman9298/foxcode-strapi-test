import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { notFound } from 'next/navigation';
import { getGlobal } from '@/lib/strapi';
import { dirOf, isLocale, locales, ui } from '@/lib/i18n';
import { Footer, Header } from '@/components/chrome';
import { BackToTop } from '@/components/client';
import { CookieBanner, HeaderReveal, IntroStage, SmoothScroll } from '@/components/motion';
import '../globals.css';

const biennale = localFont({
  variable: '--font-latin', display: 'swap',
  src: [
    { path: '../../fonts/biennale/light.otf', weight: '300' },
    { path: '../../fonts/biennale/regular.otf', weight: '400' },
    { path: '../../fonts/biennale/medium.otf', weight: '500' },
    { path: '../../fonts/biennale/semibold.otf', weight: '600' },
    { path: '../../fonts/biennale/bold.otf', weight: '700' },
  ],
});
const dinNext = localFont({
  variable: '--font-arabic', display: 'swap',
  src: [
    { path: '../../fonts/din/light.otf', weight: '300' },
    { path: '../../fonts/din/regular.otf', weight: '400' },
    { path: '../../fonts/din/medium.otf', weight: '500' },
    { path: '../../fonts/din/bold.otf', weight: '700' },
  ],
});

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<'/[lang]'>): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const g = await getGlobal(lang);
  return {
    metadataBase: new URL(process.env.SITE_URL || 'http://localhost:3000'),
    title: { default: g?.defaultSeo?.metaTitle || g?.siteName || 'Foxcode', template: `%s | ${g?.siteName || 'Foxcode'}` },
    description: g?.defaultSeo?.metaDescription,
    icons: g?.favicon ? [{ url: g.favicon.url }] : undefined,
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps<'/[lang]'>) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const g = await getGlobal(lang);
  if (!g) throw new Error(`Global settings missing for locale "${lang}" — publish them in Strapi.`);
  return (
    <html lang={lang} dir={dirOf(lang)} className={`${biennale.variable} ${dinNext.variable} scroll-smooth`}>
      <body className={`antialiased ${lang === 'ar' ? 'font-arabic' : 'font-latin'}`}>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-white focus:px-4 focus:py-2">{ui[lang].skip}</a>
        <SmoothScroll />
        <IntroStage>
          <HeaderReveal><Header g={g} locale={lang} /></HeaderReveal>
          <main id="main" className="relative">{children}</main>
        </IntroStage>
        <Footer g={g} />
        <BackToTop label={ui[lang].scrollTop} />
        {g.cookieTitle && (
          <CookieBanner privacyUrl={g.privacyUrl} t={{
            title: g.cookieTitle, text: g.cookieText || '', agreement: g.cookieAgreement || '', privacy: g.cookiePrivacyLabel || '',
            accept: g.cookieAccept || 'OK', decline: g.cookieDecline || '×',
          }} />
        )}
      </body>
    </html>
  );
}
