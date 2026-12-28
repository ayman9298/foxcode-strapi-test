import NextLink from 'next/link';
import type { GlobalSettings } from '@/lib/types';
import { toLines } from '@/lib/types';
import { otherLocale, type Locale } from '@/lib/i18n';
import { CmsImage, CmsLink, CmsVideo } from './ui';

export function Header({ g, locale }: { g: GlobalSettings; locale: Locale }) {
  const other = otherLocale(locale);
  return (
    <header className="border-b border-primary-gray-200 bg-white py-4 md:py-[22px]">
      <div className="container mx-auto flex items-center justify-between max-sm:px-5">
        <NextLink href={`/${locale}`} aria-label={g.siteName}>
          <CmsImage media={g.logo} priority className="h-[26px] w-auto" sizes="158px" alt={g.siteName} />
        </NextLink>
        <nav className="flex items-center gap-3" aria-label="Main">
          <a href={`/${locale}#contact`} className="rounded-full border border-primary-gray-300 bg-white px-[18px] py-2.5 text-base font-medium text-primary-gray-700 hover:bg-primary-gray-50 max-sm:hidden">
            {g.contactLabel}
          </a>
          <NextLink href={`/${other}`} hrefLang={other} lang={other}
            className="inline-flex items-center gap-2 rounded-full border border-primary-gray-300 bg-white px-[18px] py-2.5 text-base font-medium text-primary-gray-700 hover:bg-primary-gray-50">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m5 8 6 6M4 14l6-6 2-3M2 5h12M7 2h1M22 22l-5-10-5 10M14 18h6" /></svg>
            <span>{other.toUpperCase()}</span>
            <span className="sr-only">{g.languageLabel}</span>
          </NextLink>
        </nav>
      </div>
    </header>
  );
}

export function Footer({ g }: { g: GlobalSettings }) {
  return (
    <footer className="relative overflow-hidden bg-primary-brand-dark pt-14 text-white">
      <CmsVideo media={g.footerVideo} className="absolute inset-0 h-full w-full object-cover" />
      <div aria-hidden className="absolute inset-0" style={{ background: 'linear-gradient(155deg, rgba(17,29,56,.89) 23.11%, #101B34 83.89%)' }} />
      <div aria-hidden className="absolute right-0 top-0 h-full w-full opacity-10">
        <div className="absolute right-[-10%] top-[20%] h-[70%] w-[70%] rounded-full bg-blue-500 blur-[100px]" />
      </div>
      <div className="container relative z-10 mx-auto max-sm:px-5">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="text-4xl font-bold">{g.footerCtaTitle}</h2>
            <p className="mt-4 max-w-xl text-base text-white/85">{g.footerCtaText} <strong className="text-white">{g.footerCtaNote}</strong></p>
          </div>
          <div className="flex flex-wrap gap-3">
            {g.footerContactLabel && <a href="#contact" className="rounded-full bg-primary-brand-500 px-6 py-3 text-lg font-medium hover:bg-primary-brand-700">{g.footerContactLabel}</a>}
            {g.footerQuoteUrl && <CmsLink link={{ label: g.footerQuoteLabel || '', url: g.footerQuoteUrl, openInNewTab: true }} className="rounded-full border border-white/40 px-6 py-3 text-lg font-medium hover:bg-white/10" />}
          </div>
        </div>
        <div className="mt-12 rounded-2xl bg-white/5 p-8 backdrop-blur-md">
          <div className="grid gap-10 md:grid-cols-[2fr_1fr_1fr]">
            <div>
              <CmsImage media={g.logoWhite} className="h-6 w-auto" sizes="120px" alt={g.siteName} />
              <p className="mt-5 max-w-sm text-base text-white/80">{g.footerAbout}</p>
            </div>
            <div>
              <h3 className="text-lg font-bold">{g.careerTitle}</h3>
              <p className="mt-3 text-base text-white/80">{g.careerText}</p>
              {g.careerEmail && <a className="mt-2 block text-base hover:underline" href={`mailto:${g.careerEmail}`}>{g.careerEmail}</a>}
            </div>
            <div>
              <h3 className="text-lg font-bold">{g.workTitle}</h3>
              <p className="mt-3 text-base text-white/80">{g.workText}</p>
              {g.workEmail && <a className="mt-2 block text-base hover:underline" href={`mailto:${g.workEmail}`}>{g.workEmail}</a>}
              {g.phone && <a className="mt-2 block text-base hover:underline" href={`tel:${g.phone.replace(/\s/g, '')}`} dir="ltr">{g.phone}</a>}
            </div>
          </div>
          <div className="mt-10 flex flex-col gap-4 border-t border-white/15 pt-6 text-sm text-white/80 md:flex-row md:justify-between">
            <p>{toLines(g.countries).join(' - ')}</p>
            <p>{g.copyright}{g.privacyUrl && <> | <NextLink href={g.privacyUrl} className="hover:underline">{g.privacyLabel}</NextLink></>}</p>
          </div>
        </div>
        <div className="flex items-center justify-between py-6">
          {g.deckUrl && (
            <a href={g.deckUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-sm">
              <span className="grid size-10 place-items-center rounded-full bg-white/10" aria-hidden="true">↓</span>
              <span><span className="block">{g.deckLabel}</span><span className="text-white/60">{g.deckMeta}</span></span>
            </a>
          )}
          <ul className="flex gap-2">
            {(g.socialLinks || []).map((l) => (
              <li key={l.url}><CmsLink link={l} className="grid size-9 place-items-center rounded-full bg-white/10 text-xs font-bold hover:bg-white/20">{l.label.slice(0, 2)}</CmsLink></li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
