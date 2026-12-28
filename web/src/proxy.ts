import { NextResponse, type NextRequest } from 'next/server';
import { defaultLocale, isLocale } from '@/lib/i18n';

/** Redirects locale-less URLs ("/", "/contact") to a locale, preferring the browser language. */
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const first = pathname.split('/')[1] || '';
  if (isLocale(first)) return NextResponse.next();
  const accept = req.headers.get('accept-language') || '';
  const preferred = /^\s*ar\b/i.test(accept) ? 'ar' : /^\s*en\b/i.test(accept) ? 'en' : defaultLocale;
  const url = req.nextUrl.clone();
  url.pathname = `/${preferred}${pathname === '/' ? '' : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ['/((?!api|_next|uploads|favicon.ico|robots.txt|sitemap.xml|.*\\..*).*)'],
};
