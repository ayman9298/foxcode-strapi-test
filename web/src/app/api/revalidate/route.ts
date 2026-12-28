import { revalidateTag } from 'next/cache';
import { timingSafeEqual } from 'node:crypto';
import { CMS_TAG } from '@/lib/strapi';

/** Called by the Strapi webhook on publish/unpublish/update. Expires cached CMS data immediately. */
export async function POST(req: Request) {
  const secret = process.env.REVALIDATE_SECRET || '';
  const got = req.headers.get('x-revalidate-secret') || '';
  const ok = secret.length > 0 && got.length === secret.length && timingSafeEqual(Buffer.from(got), Buffer.from(secret));
  if (!ok) return Response.json({ revalidated: false, error: 'unauthorized' }, { status: 401 });

  const body = (await req.json().catch(() => ({}))) as { event?: string; model?: string; entry?: { locale?: string } };
  revalidateTag(CMS_TAG, { expire: 0 }); // next request fetches fresh content
  console.info(`[revalidate] ${body.event ?? 'manual'} ${body.model ?? ''} ${body.entry?.locale ?? ''}`.trim());
  return Response.json({ revalidated: true, event: body.event ?? null, model: body.model ?? null, at: new Date().toISOString() });
}
