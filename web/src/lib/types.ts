// Types mirroring the Strapi content model (cms/scripts/gen-schema.mjs).

export type Media = {
  id: number;
  url: string;
  alternativeText?: string | null;
  width?: number | null;
  height?: number | null;
  mime: string;
};

export type Link = { label: string; url: string; openInNewTab?: boolean; variant?: 'primary' | 'secondary' | 'ghost' };
export type Seo = { metaTitle: string; metaDescription: string; keywords?: string | null; ogImage?: Media | null; noIndex?: boolean };
export type Stat = { id: number; value: string; label: string };

type Base<T extends string> = { __component: T; id: number };

export type HeroSection = Base<'sections.hero'> & {
  title: string; paragraph?: string; cta?: Link | null; ctaHoverText?: string; artwork?: Media | null; videoUrl?: string | null; stats: Stat[]; logos?: Media[] | null;
};
export type AboutSection = Base<'sections.about'> & {
  intro?: string; title: string; paragraph?: string; avatars?: Media[] | null; backgroundVideo?: Media | null; stats: Stat[];
};
export type PortfolioSection = Base<'sections.portfolio'> & {
  title: string; paragraph?: string;
  projects: { id: number; title: string; description?: string; tags?: string; clientLogo?: Media | null; image?: Media | null; url?: string | null; theme?: string; bgColor?: string | null; layers?: Media[] | null; layout?: string | null }[];
};
export type ExpertiseSection = Base<'sections.expertise'> & {
  title: string; paragraph?: string; overlayVideo?: Media | null; items: { id: number; title: string; text?: string; icon?: Media | null; bullets?: string }[];
};
export type KeyServicesSection = Base<'sections.key-services'> & {
  title: string; items: { id: number; text: string; image?: Media | null }[]; video?: Media | null;
};
export type SolutionsSection = Base<'sections.solutions'> & {
  title: string; paragraph?: string; items: { id: number; title: string; text?: string }[]; cta?: Link | null; backgroundVideo?: Media | null;
};
export type ProcessSection = Base<'sections.process'> & {
  title: string; paragraph?: string; phases: { id: number; title: string; steps: string }[];
  metrics: { id: number; value: number; symbol?: string; label: string }[];
};
export type FeatureSplitSection = Base<'sections.feature-split'> & {
  title: string; content?: string; cta?: Link | null; tags?: string; logos?: Media[] | null; image?: Media | null; video?: Media | null; variant: 'phone' | 'globe';
};
export type IndustriesSection = Base<'sections.industries'> & {
  title: string; paragraph?: string; items: { id: number; title: string; description?: string; image?: Media | null }[]; note?: string; cta?: Link | null;
};
export type ClientsSection = Base<'sections.clients'> & {
  title: string; cards: { id: number; name?: string; logo?: Media | null; description: string; badges?: string }[];
};
export type FaqSection = Base<'sections.faq'> & { title: string; items: { id: number; question: string; answer: string }[] };
export type ContactSection = Base<'sections.contact'> & {
  title: string; subtitle?: string; deckTitle?: string; deckHighlight?: string; deckLabel?: string; deckUrl?: string;
  nameLabel?: string; companyLabel?: string; emailLabel?: string; phoneLabel?: string; descriptionLabel?: string;
  budgetLabel?: string; budgetOptions?: string; submitLabel?: string; successMessage?: string;
  bookCallText?: string; bookCallLinkLabel?: string; bookCallUrl?: string; avatars?: Media[] | null;
};

export type Section =
  | HeroSection | AboutSection | PortfolioSection | ExpertiseSection | KeyServicesSection | SolutionsSection
  | ProcessSection | FeatureSplitSection | IndustriesSection | ClientsSection | FaqSection | ContactSection;

export type HomePage = { documentId: string; locale: string; seo?: Seo | null; sections: Section[] };

export type GlobalSettings = {
  siteName: string; logo?: Media | null; logoWhite?: Media | null; favicon?: Media | null;
  contactLabel?: string; bookingUrl?: string; languageLabel?: string;
  footerCtaTitle?: string; footerCtaText?: string; footerCtaNote?: string; footerContactLabel?: string;
  footerQuoteLabel?: string; footerQuoteUrl?: string; footerVideo?: Media | null; footerAbout?: string;
  careerTitle?: string; careerText?: string; careerEmail?: string; workTitle?: string; workText?: string; workEmail?: string;
  phone?: string; countries?: string; copyright?: string; privacyLabel?: string; privacyUrl?: string;
  deckLabel?: string; deckMeta?: string; deckUrl?: string; socialLinks?: Link[]; defaultSeo?: Seo | null;
  cookieTitle?: string; cookieText?: string; cookieAgreement?: string; cookiePrivacyLabel?: string; cookieAccept?: string; cookieDecline?: string;
};

/** "One item per line" fields -> array */
export const toLines = (s?: string | null) => (s || '').split('\n').map((x) => x.trim()).filter(Boolean);
