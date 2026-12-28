import type { Core } from '@strapi/strapi';

/** Deep-populates every section so the frontend gets the whole page in one request. */
export const sections = {
  on: {
    'sections.hero': { populate: { cta: true, artwork: true, stats: true, logos: true } },
    'sections.about': { populate: { avatars: true, backgroundVideo: true, stats: true } },
    'sections.portfolio': { populate: { projects: { populate: { clientLogo: true, image: true, layers: true } } } },
    'sections.expertise': { populate: { items: { populate: { icon: true } }, overlayVideo: true } },
    'sections.key-services': { populate: { items: { populate: { image: true } }, video: true } },
    'sections.solutions': { populate: { items: true, cta: true, backgroundVideo: true } },
    'sections.process': { populate: { phases: true, metrics: true } },
    'sections.feature-split': { populate: { cta: true, logos: true, image: true, video: true } },
    'sections.industries': { populate: { items: { populate: { image: true } }, cta: true } },
    'sections.clients': { populate: { cards: { populate: { logo: true } } } },
    'sections.faq': { populate: { items: true } },
    'sections.contact': { populate: { avatars: true } },
  },
};

export default (_config: unknown, { strapi: _s }: { strapi: Core.Strapi }) => async (ctx: any, next: () => Promise<void>) => {
  ctx.query.populate = { seo: { populate: { ogImage: true } }, sections };
  await next();
};
