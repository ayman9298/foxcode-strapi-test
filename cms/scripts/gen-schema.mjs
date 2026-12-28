// Generates Strapi content-type and component schemas for the Foxcode template.
// Run: node scripts/gen-schema.mjs   (re-run safely after editing the definitions below)
//
// Text conventions for editors (rendered by the frontend):
//   *word*   -> brand highlight colour      **word** -> bold      new line -> line break
//   "Lines" fields: one item per line.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const L = { pluginOptions: { i18n: { localized: true } } }; // localized field marker

const str = (o = {}) => ({ type: 'string', ...L, ...o });
const txt = (o = {}) => ({ type: 'text', ...L, ...o });
const req = (f) => ({ ...f, required: true });
const media = (types = ['images'], multiple = false) => ({
  type: 'media', multiple, allowedTypes: types, ...L,
});
const comp = (component, repeatable = false, o = {}) => ({ type: 'component', component, repeatable, ...L, ...o });

const HL = 'Use *text* for brand-coloured highlight, **text** for bold, new line for a line break.';
const LINES = 'One item per line.';

// ---------- components ----------
const components = {
  shared: {
    link: {
      displayName: 'Link', icon: 'link',
      attributes: {
        label: req(str()),
        url: req(str()),
        openInNewTab: { type: 'boolean', default: false },
        variant: { type: 'enumeration', enum: ['primary', 'secondary', 'ghost'], default: 'primary' },
      },
    },
    seo: {
      displayName: 'SEO', icon: 'search',
      attributes: {
        metaTitle: req(str({ maxLength: 70 })),
        metaDescription: req(txt({ maxLength: 180 })),
        keywords: txt({ description: 'Comma separated' }),
        ogImage: media(['images']),
        noIndex: { type: 'boolean', default: false },
      },
    },
  },
  elements: {
    stat: { displayName: 'Stat', icon: 'chartCircle', attributes: { value: req(str()), label: req(str()) } },
    metric: {
      displayName: 'Metric', icon: 'chartBubble',
      attributes: { value: req({ type: 'integer' }), symbol: str(), label: req(str()) },
    },
    card: { displayName: 'Card', icon: 'apps', attributes: { title: req(str()), text: txt() } },
    'expertise-item': {
      displayName: 'Expertise item', icon: 'puzzle',
      attributes: { title: req(str()), text: txt(), icon: media(), bullets: txt({ description: LINES }) },
    },
    'service-card': {
      displayName: 'Service card', icon: 'cube',
      attributes: { text: req(txt({ description: HL })), image: media() },
    },
    project: {
      displayName: 'Portfolio project', icon: 'briefcase',
      attributes: {
        title: req(str()), description: txt(), tags: txt({ description: LINES }),
        clientLogo: media(), image: media(), url: str(),
        theme: { type: 'enumeration', enum: ['light', 'dark', 'brand'], default: 'light' },
        bgColor: str({ description: 'Mockup background colour, e.g. #D4EFF9' }),
        layers: media(['images'], true),
        layout: { type: 'enumeration', enum: ['oman-oil', 'al-yusr', 'ifit', 'tamluk'], default: 'oman-oil', description: 'Where the floating mockup layers sit' },
      },
    },
    'process-phase': {
      displayName: 'Process phase', icon: 'layer',
      attributes: { title: req(str()), steps: req(txt({ description: LINES })) },
    },
    industry: {
      displayName: 'Industry', icon: 'earth',
      attributes: { title: req(str()), description: txt(), image: media() },
    },
    'client-card': {
      displayName: 'Client card', icon: 'star',
      attributes: { name: str(), logo: media(), description: req(txt()), badges: txt({ description: LINES }) },
    },
    'faq-item': { displayName: 'FAQ item', icon: 'question', attributes: { question: req(str()), answer: req(txt()) } },
  },
  sections: {
    hero: {
      displayName: 'Hero', icon: 'star',
      attributes: {
        title: req(txt({ description: HL })), paragraph: txt(), cta: comp('shared.link'),
        ctaHoverText: str(), artwork: media(['images']), videoUrl: str({ description: 'MP4 shown inside the logo shape (poster = artwork)' }), stats: comp('elements.stat', true), logos: media(['images'], true),
      },
    },
    about: {
      displayName: 'About / impact', icon: 'chartPie',
      attributes: {
        intro: txt({ description: HL }), title: req(txt({ description: HL })), paragraph: txt(),
        avatars: media(['images'], true), backgroundVideo: media(['videos']), stats: comp('elements.stat', true),
      },
    },
    portfolio: {
      displayName: 'Portfolio', icon: 'briefcase',
      attributes: { title: req(txt({ description: HL })), paragraph: txt(), projects: comp('elements.project', true) },
    },
    expertise: {
      displayName: 'Expertise areas', icon: 'puzzle',
      attributes: { title: req(str()), paragraph: txt(), items: comp('elements.expertise-item', true), overlayVideo: media(['videos']) },
    },
    'key-services': {
      displayName: 'Key services', icon: 'cube',
      attributes: { title: req(txt({ description: HL })), items: comp('elements.service-card', true), video: media(['videos']) },
    },
    solutions: {
      displayName: 'Solutions (dark)', icon: 'bulletList',
      attributes: {
        title: req(txt({ description: HL })), paragraph: txt(), items: comp('elements.card', true),
        cta: comp('shared.link'), backgroundVideo: media(['videos']),
      },
    },
    process: {
      displayName: 'Agile process', icon: 'layer',
      attributes: {
        title: req(txt({ description: HL })), paragraph: txt(), phases: comp('elements.process-phase', true),
        metrics: comp('elements.metric', true),
      },
    },
    'feature-split': {
      displayName: 'Feature split', icon: 'layout',
      attributes: {
        title: req(txt({ description: HL })), content: txt({ description: 'Blank line = new paragraph' }),
        cta: comp('shared.link'), tags: txt({ description: LINES }), logos: media(['images'], true),
        image: media(), video: media(['videos']),
        variant: { type: 'enumeration', enum: ['phone', 'globe'], default: 'phone' },
      },
    },
    industries: {
      displayName: 'Industries', icon: 'earth',
      attributes: {
        title: req(txt({ description: HL })), paragraph: txt(), items: comp('elements.industry', true),
        note: txt({ description: HL }), cta: comp('shared.link'),
      },
    },
    clients: {
      displayName: 'Clients', icon: 'star',
      attributes: { title: req(txt({ description: HL })), cards: comp('elements.client-card', true) },
    },
    faq: {
      displayName: 'FAQ', icon: 'question',
      attributes: { title: req(txt({ description: HL })), items: comp('elements.faq-item', true) },
    },
    contact: {
      displayName: 'Contact form', icon: 'envelop',
      attributes: {
        title: req(str()), subtitle: txt(), deckTitle: str(), deckHighlight: str(), deckLabel: str(), deckUrl: str(),
        nameLabel: str(), companyLabel: str(), emailLabel: str(), phoneLabel: str(), descriptionLabel: str(),
        budgetLabel: str(), budgetOptions: txt({ description: LINES }), submitLabel: str(), successMessage: str(),
        bookCallText: str(), bookCallLinkLabel: str(), bookCallUrl: str(), avatars: media(['images'], true),
      },
    },
  },
};

// ---------- content types ----------
const SECTIONS = Object.keys(components.sections).map((k) => `sections.${k}`);
const contentTypes = {
  'home-page': {
    kind: 'singleType', collectionName: 'home_pages',
    info: { singularName: 'home-page', pluralName: 'home-pages', displayName: 'Home page', description: 'Home page built from reorderable sections' },
    options: { draftAndPublish: true }, pluginOptions: { i18n: { localized: true } },
    attributes: {
      seo: comp('shared.seo'),
      sections: { type: 'dynamiczone', components: SECTIONS, ...L },
    },
  },
  global: {
    kind: 'singleType', collectionName: 'globals',
    info: { singularName: 'global', pluralName: 'globals', displayName: 'Global settings', description: 'Header, footer, contact details and default SEO' },
    options: { draftAndPublish: true }, pluginOptions: { i18n: { localized: true } },
    attributes: {
      siteName: req(str()), logo: media(['images']), logoWhite: media(['images']), favicon: media(['images']),
      contactLabel: str(), bookingUrl: str(), languageLabel: str(),
      footerCtaTitle: str(), footerCtaText: txt(), footerCtaNote: str(),
      footerContactLabel: str(), footerQuoteLabel: str(), footerQuoteUrl: str(), footerVideo: media(['videos']),
      footerAbout: txt(), careerTitle: str(), careerText: str(), careerEmail: str(),
      workTitle: str(), workText: str(), workEmail: str(), phone: str(),
      countries: txt({ description: LINES }), copyright: str(), privacyLabel: str(), privacyUrl: str(),
      deckLabel: str(), deckMeta: str(), deckUrl: str(),
      socialLinks: comp('shared.link', true), defaultSeo: comp('shared.seo'),
      cookieTitle: str(), cookieText: txt(), cookieAgreement: str(), cookiePrivacyLabel: str(), cookieAccept: str(), cookieDecline: str(),
    },
  },
  lead: {
    kind: 'collectionType', collectionName: 'leads',
    info: { singularName: 'lead', pluralName: 'leads', displayName: 'Lead', description: 'Contact-form submissions from the website' },
    options: { draftAndPublish: false },
    attributes: {
      name: { type: 'string', required: true }, company: { type: 'string', required: true },
      email: { type: 'email', required: true }, phone: { type: 'string' },
      description: { type: 'text', required: true }, budget: { type: 'string' },
      locale: { type: 'string' }, source: { type: 'string' },
      leadStatus: { type: 'enumeration', enum: ['new', 'contacted', 'qualified', 'closed'], default: 'new' },
    },
  },
};

// ---------- write ----------
const w = (p, o) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, JSON.stringify(o, null, 2) + '\n'); };
const strip = (attrs) => Object.fromEntries(Object.entries(attrs).map(([k, v]) => {
  const { pluginOptions, ...rest } = v; return [k, rest]; // components have no i18n options
}));
for (const [cat, items] of Object.entries(components)) {
  for (const [name, def] of Object.entries(items)) {
    w(path.join(root, 'src/components', cat, `${name}.json`), {
      collectionName: `components_${cat}_${name.replace(/-/g, '_')}`,
      info: { displayName: def.displayName, icon: def.icon }, options: {}, attributes: strip(def.attributes),
    });
  }
}
for (const [name, def] of Object.entries(contentTypes)) {
  const base = path.join(root, 'src/api', name);
  const { attributes, ...rest } = def;
  w(path.join(base, 'content-types', name, 'schema.json'), { ...rest, attributes: def.pluginOptions ? attributes : strip(attributes) });
  const uid = `api::${name}.${name}`;
  const files = {
    controllers: `import { factories } from '@strapi/strapi';\nexport default factories.createCoreController('${uid}');\n`,
    services: `import { factories } from '@strapi/strapi';\nexport default factories.createCoreService('${uid}');\n`,
    routes: `import { factories } from '@strapi/strapi';\nexport default factories.createCoreRouter('${uid}');\n`,
  };
  for (const [dir, code] of Object.entries(files)) {
    const f = path.join(base, dir, `${name}.ts`);
    if (!fs.existsSync(f)) { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, code); }
  }
}
console.log('schemas written:', Object.values(components).reduce((n, c) => n + Object.keys(c).length, 0), 'components,', Object.keys(contentTypes).length, 'content types');
