import type { Core } from '@strapi/strapi';

export default (_config: unknown, { strapi: _s }: { strapi: Core.Strapi }) => async (ctx: any, next: () => Promise<void>) => {
  ctx.query.populate = {
    logo: true, logoWhite: true, favicon: true, footerVideo: true, socialLinks: true,
    defaultSeo: { populate: { ogImage: true } },
  };
  await next();
};
