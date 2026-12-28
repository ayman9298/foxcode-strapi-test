import Image from 'next/image';
import NextLink from 'next/link';
import { Fragment, type ReactNode } from 'react';
import type { Link, Media } from '@/lib/types';
import { LazyVideo } from './client';

/**
 * Renders the editor text convention:
 *   *text* -> brand highlight, **text** -> bold, newline -> <br/>, blank line -> new paragraph (block mode)
 */
export function RichText({ text, hl = 'text-primary-brand-500', block = false, pClass = '' }: {
  text?: string | null; hl?: string; block?: boolean; pClass?: string;
}) {
  if (!text) return null;
  const withBreaks = (s: string, k: string) =>
    s.split('\n').map((line, i) => (
      <Fragment key={`${k}-${i}`}>{i > 0 && <br />}{line}</Fragment>
    ));
  const inline = (s: string, k: string): ReactNode[] =>
    s.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).filter(Boolean).map((p, j) => {
      const key = `${k}${j}`;
      if (p.startsWith('**') && p.endsWith('**')) return <strong key={key} className="font-bold">{withBreaks(p.slice(2, -2), key)}</strong>;
      if (p.startsWith('*') && p.endsWith('*') && p.length > 2) return <span key={key} className={hl}>{withBreaks(p.slice(1, -1), key)}</span>;
      return <Fragment key={key}>{withBreaks(p, key)}</Fragment>;
    });
  if (!block) return <>{inline(text, 'r')}</>;
  return (
    <>
      {text.split(/\n\s*\n/).map((para, i) => (
        <p key={i} className={pClass}>{inline(para, `p${i}`)}</p>
      ))}
    </>
  );
}

const isExternal = (url: string) => /^(https?:|mailto:|tel:)/.test(url);

export function CmsLink({ link, className, children }: { link: Link; className?: string; children?: ReactNode }) {
  const ext = isExternal(link.url);
  const props = link.openInNewTab || (ext && !link.url.startsWith('mailto') && !link.url.startsWith('tel'))
    ? { target: '_blank', rel: 'noopener noreferrer' } : {};
  if (ext) return <a href={link.url} className={className} {...props}>{children ?? link.label}</a>;
  return <NextLink href={link.url} className={className} {...props}>{children ?? link.label}</NextLink>;
}

export function Button({ link, variant, className = '' }: { link?: Link | null; variant?: 'primary' | 'secondary' | 'dark' | 'ghost'; className?: string }) {
  if (!link) return null;
  const v = variant || link.variant || 'primary';
  const styles: Record<string, string> = {
    primary: 'bg-primary-brand-500 text-white hover:bg-primary-brand-700',
    secondary: 'bg-white text-primary-gray-700 border border-primary-gray-300 hover:bg-primary-gray-50',
    dark: 'bg-white/10 text-white border border-white/20 hover:bg-white/20',
    ghost: 'text-white hover:underline',
  };
  return (
    <CmsLink link={link} className={`inline-flex items-center justify-center gap-2 rounded-full px-7 py-4 text-lg font-medium transition-colors duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-brand-500 ${styles[v]} ${className}`} />
  );
}

/** Strapi media URLs are relative (/uploads/...) and proxied through Next (see next.config.ts). */
export function CmsImage({ media, className, sizes = '100vw', priority = false, fill = false, alt }: {
  media?: Media | null; className?: string; sizes?: string; priority?: boolean; fill?: boolean; alt?: string;
}) {
  if (!media) return null;
  const isSvg = media.mime === 'image/svg+xml';
  const altText = alt ?? media.alternativeText ?? '';
  const prio = priority ? ({ preload: true, fetchPriority: 'high', loading: 'eager' } as const) : {};
  if (fill) return <Image src={media.url} alt={altText} fill sizes={sizes} className={className} {...prio} unoptimized={isSvg} />;
  return (
    <Image src={media.url} alt={altText} width={media.width || 400} height={media.height || 300}
      sizes={sizes} className={className} {...prio} unoptimized={isSvg} />
  );
}

export function CmsVideo({ media, className }: { media?: Media | null; className?: string }) {
  if (!media) return null;
  return <LazyVideo src={media.url} type={media.mime} className={className} />;
}

export function Eyebrow({ text, className = '' }: { text: string; className?: string }) {
  return <p className={`text-base text-primary-gray-900 ${className}`}><RichText text={text} hl="" /></p>;
}
