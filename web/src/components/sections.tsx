import type {
  AboutSection, ClientsSection, ContactSection, ExpertiseSection, FaqSection, FeatureSplitSection, HeroSection,
  IndustriesSection, KeyServicesSection, PortfolioSection, ProcessSection, Section, SolutionsSection,
} from '@/lib/types';
import { toLines } from '@/lib/types';
import { ui, type Locale } from '@/lib/i18n';
import { Button, CmsImage, CmsLink, CmsVideo, Eyebrow, RichText } from './ui';
import { ContactForm, Counter } from './client';

const container = 'container mx-auto max-sm:px-5';

function Hero({ s }: { s: HeroSection }) {
  return (
    <section className={`${container} flex flex-col items-center pt-8 lg:pt-11`}>
      <h1 className="max-w-[20ch] text-center text-[32px] font-bold leading-normal text-primary-gray-900 md:text-[42px] lg:text-[48px] lg:leading-[66px] rtl:leading-[1.8]">
        <RichText text={s.title} />
      </h1>
      {s.paragraph && <p className="mt-5 max-w-2xl text-center text-base text-primary-gray-900 md:text-body">{s.paragraph}</p>}
      {s.cta && (
        <div className="group relative mt-6 lg:mt-10">
          <Button link={s.cta} />
          {s.ctaHoverText && (
            <span role="tooltip" className="pointer-events-none absolute start-1/2 top-full mt-3 w-max max-w-60 -translate-x-1/2 rounded-xl bg-primary-gray-900 px-3 py-2 text-center text-sm text-white opacity-0 transition group-hover:opacity-100 rtl:translate-x-1/2">
              {s.ctaHoverText}
            </span>
          )}
        </div>
      )}
      <div aria-hidden="true" className="hero-art relative mt-12 h-[200px] w-full overflow-hidden md:h-[300px]">
        <CmsImage media={s.artwork} fill priority sizes="100vw" className="object-cover" alt="" />
      </div>
      <div className="mt-10 flex w-full flex-col items-center gap-10 md:flex-row md:justify-between">
        <dl className="flex gap-8">
          {s.stats.map((st) => (
            <div key={st.id} className="flex flex-col-reverse">
              <dt className="text-body">{st.label}</dt>
              <dd className="text-body font-bold text-primary-gray-900"><Counter value={st.value} /></dd>
            </div>
          ))}
        </dl>
        {!!s.logos?.length && (
          <ul className="flex flex-wrap items-center justify-center gap-10">
            {s.logos.map((l) => <li key={l.id}><CmsImage media={l} className="h-7 w-auto object-contain" sizes="110px" /></li>)}
          </ul>
        )}
      </div>
    </section>
  );
}

function About({ s }: { s: AboutSection }) {
  const avatars = s.avatars || [];
  return (
    <section className="mt-24 flex flex-col items-center gap-4 text-center lg:mt-32">
      {s.intro && <p className={`${container} max-w-lg text-base text-primary-gray-900 md:text-body`}><RichText text={s.intro} hl="" /></p>}
      <div aria-hidden="true" className="my-10 h-40 w-px bg-gradient-to-b from-primary-brand-500 to-transparent" />
      <div className="relative w-full overflow-hidden py-20 md:py-28 lg:py-36" style={{ background: 'linear-gradient(151deg, #131F3C 42.66%, rgba(19,31,60,.7) 87.83%)' }}>
        <CmsVideo media={s.backgroundVideo} className="absolute inset-0 -z-0 h-full w-full object-cover opacity-60" />
        <div className={`${container} relative flex flex-col items-center`}>
          <h2 className="text-center text-3xl font-bold text-white md:text-h2 lg:leading-[48px]"><RichText text={s.title} hl="text-[#BCCFFF]" /></h2>
          {s.paragraph && <p className="mt-4 max-w-xl text-center text-body text-white/90">{s.paragraph}</p>}
          <div className="mt-14 grid w-full grid-cols-1 gap-6 md:auto-rows-[12rem] md:grid-cols-2 lg:grid-cols-3">
            {s.stats.map((st, i) => (
              <div key={st.id} className={`glass flex flex-col justify-end overflow-hidden rounded-lg p-6 text-start md:p-8 ${i === 0 ? 'md:row-span-2' : ''}`}>
                {i === 0 && avatars.length > 0 && (
                  <div className="mb-auto space-y-2.5 overflow-hidden" dir="ltr" aria-hidden="true">
                    {[0, 1].map((row) => (
                      <div key={row} className="flex w-max gap-2.5 marquee" style={{ animationDirection: row ? 'reverse' : 'normal', animationDuration: row ? '20s' : '15s' }}>
                        {[...avatars.slice(row * 8, row * 8 + 8), ...avatars.slice(row * 8, row * 8 + 8)].map((a, j) => (
                          <CmsImage key={`${a.id}-${j}`} media={a} alt="" sizes="48px" className="size-12 rounded-full border-2 border-white/40 object-cover grayscale-[40%]" />
                        ))}
                      </div>
                    ))}
                  </div>
                )}
                <p className="text-5xl font-medium text-white"><Counter value={st.value} /></p>
                <p className="mt-2 text-base text-white/80">{st.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Portfolio({ s }: { s: PortfolioSection }) {
  return (
    <section className="bg-primary-brand-25 py-14 md:py-16 lg:py-[144px]">
      <div className={container}>
        <Eyebrow text={s.title} />
        {s.paragraph && <p className="mt-6 max-w-2xl text-xl font-bold leading-relaxed text-primary-gray-900 md:text-2xl">{s.paragraph}</p>}
        <div className="mt-16 space-y-24 lg:space-y-32">
          {s.projects.map((p, i) => (
            <article key={p.id} className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2">
              <div className={i % 2 ? 'lg:order-2' : ''}>
                <CmsImage media={p.clientLogo} className="h-10 w-auto object-contain" sizes="160px" />
                <h3 className="mt-6 text-2xl font-bold leading-snug text-primary-gray-900 md:text-[32px] md:leading-[44px]">{p.title}</h3>
                {p.description && <p className="mt-4 max-w-md text-base text-primary-gray-600">{p.description}</p>}
                <ul className="mt-8 flex flex-wrap gap-2">
                  {toLines(p.tags).map((t) => <li key={t} className="rounded-full border border-primary-gray-200 bg-white px-4 py-1.5 text-sm text-primary-gray-700">{t}</li>)}
                </ul>
              </div>
              <div className={`relative flex aspect-[6/5] items-end justify-center overflow-hidden rounded-3xl ${p.theme === 'brand' ? 'bg-[#0b6aa8]' : p.theme === 'dark' ? 'bg-[#0b1f2b]' : 'bg-primary-brand-50'}`}>
                <CmsImage media={p.image} className="h-[88%] w-auto max-w-[90%] object-contain object-bottom" sizes="(min-width:1024px) 600px, 90vw" />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Expertise({ s }: { s: ExpertiseSection }) {
  return (
    <section className={`${container} mt-28 lg:mt-36`}>
      <Eyebrow text={s.title} />
      {s.paragraph && <h2 className="mt-3 max-w-xl text-xl font-bold leading-snug text-primary-gray-900 md:text-2xl">{s.paragraph}</h2>}
      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {s.items.map((it) => (
          <details key={it.id} className="group rounded-2xl bg-primary-gray-50 p-6 open:bg-primary-brand-25 md:p-8">
            <summary className="flex cursor-pointer list-none items-start justify-between gap-4 [&::-webkit-details-marker]:hidden">
              <span>
                <span className="grid size-16 place-items-center rounded-xl bg-primary-brand-dark"><CmsImage media={it.icon} className="size-9 object-contain" sizes="40px" /></span>
                <span className="mt-6 block text-xl font-bold text-primary-gray-900">{it.title}</span>
                {it.text && <span className="mt-4 block text-base text-primary-gray-700">{it.text}</span>}
              </span>
              <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full border border-primary-gray-200 bg-white text-xl transition group-open:rotate-45">+</span>
            </summary>
            <ul className="mt-5 flex flex-wrap gap-2">
              {toLines(it.bullets).map((b) => <li key={b} className="rounded-full bg-white px-3 py-1.5 text-sm text-primary-gray-700 shadow-sm">{b}</li>)}
            </ul>
          </details>
        ))}
      </div>
    </section>
  );
}

const SERVICE_BG = ['bg-[#7069d8]', 'bg-primary-brand-900', 'bg-primary-brand-500', 'bg-primary-gray-300'];
function KeyServices({ s }: { s: KeyServicesSection }) {
  return (
    <section className={`${container} mt-32 lg:mt-44`}>
      <h2 className="text-4xl font-bold leading-tight text-primary-gray-900"><RichText text={s.title} /></h2>
      <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-14">
        {s.items.map((it, i) => (
          <div key={it.id} className={`relative flex min-h-[250px] overflow-hidden rounded-xl p-9 text-2xl leading-snug text-white ${SERVICE_BG[i % 4]} ${i === 2 ? 'items-end' : 'items-start'}`}>
            {it.image && <CmsImage media={it.image} fill sizes="300px" className={i === 2 ? 'object-contain object-top !h-[62%] !top-2' : 'object-cover opacity-40 mix-blend-luminosity'} />}
            {!it.image && <CmsVideo media={s.video} className="absolute inset-0 h-full w-full object-cover opacity-30" />}
            <p className="relative"><RichText text={it.text} hl="" /></p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Solutions({ s }: { s: SolutionsSection }) {
  return (
    <section className="relative mt-32 overflow-hidden bg-[#19243F] pb-20 pt-14 lg:mt-72 lg:pt-24">
      <CmsVideo media={s.backgroundVideo} className="absolute inset-0 h-full w-full object-cover opacity-40" />
      <div className={`${container} relative`}>
        <Eyebrow text={s.title} className="!text-white" />
        {s.paragraph && <p className="mt-6 max-w-2xl text-xl font-bold leading-relaxed text-white md:text-2xl">{s.paragraph}</p>}
        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {s.items.map((it) => (
            <div key={it.id} className="glass flex min-h-64 flex-col justify-between rounded-lg p-6">
              <h3 className="text-xl font-bold text-white">{it.title}</h3>
              {it.text && <p className="text-base text-white/80">{it.text}</p>}
            </div>
          ))}
        </div>
        {s.cta && <div className="mt-14 flex justify-center"><Button link={s.cta} variant="dark" /></div>}
      </div>
    </section>
  );
}

function Process({ s }: { s: ProcessSection }) {
  const phases = s.phases.map((ph) => ({ ...ph, list: toLines(ph.steps) }));
  const offsets = phases.map((_, i) => phases.slice(0, i).reduce((a, p) => a + p.list.length, 0));
  return (
    <section className={`${container} mt-20 lg:mt-48`}>
      <Eyebrow text={s.title} />
      {s.paragraph && <p className="mt-6 max-w-2xl text-xl font-bold leading-relaxed text-primary-gray-900 md:text-2xl">{s.paragraph}</p>}
      <ol className="mt-14 grid border-t border-primary-gray-200 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
        {phases.map((ph, i) => (
          <li key={ph.id} className={`py-8 ${i ? 'lg:border-s lg:ps-8' : ''} border-primary-gray-200`}>
            <h3 className="text-xl font-bold text-primary-gray-900">{ph.title}</h3>
            <ol className="mt-6 space-y-3">
              {ph.list.map((st, j) => {
                const n = offsets[i] + j + 1;
                return (
                  <li key={st} style={{ marginInlineStart: `${j * 20}px` }} className="flex w-fit items-center gap-3 rounded-full border border-primary-gray-200 bg-white py-1.5 pe-4 ps-1.5 text-base text-primary-gray-700">
                    <span className="grid size-8 place-items-center rounded-full bg-primary-gray-100 text-sm font-medium">{n}</span>{st}
                  </li>
                );
              })}
            </ol>
          </li>
        ))}
      </ol>
      <dl className="mt-14 grid gap-8 rounded-2xl bg-primary-brand-dark px-10 py-8 sm:grid-cols-3 lg:pe-[30%]">
        {s.metrics.map((m) => (
          <div key={m.id} className="flex flex-col-reverse">
            <dt className="text-base text-white/80">{m.label}</dt>
            <dd className="text-4xl font-bold text-white"><Counter value={`${m.value}${m.symbol || ''}`} /></dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function FeatureSplit({ s }: { s: FeatureSplitSection }) {
  const phone = s.variant === 'phone';
  return (
    <section className={`${container} mt-24`}>
      <div className={`relative grid grid-cols-1 items-center gap-10 overflow-hidden rounded-3xl px-6 py-14 md:px-16 lg:grid-cols-2 ${phone ? 'bg-primary-brand-dark' : 'bg-[#4169d1]'}`}>
        {!phone && <CmsVideo media={s.video} className="absolute inset-0 h-full w-full object-cover opacity-50 mix-blend-screen" />}
        <div className="relative">
          <h2 className="text-4xl font-bold leading-tight text-white"><RichText text={s.title} hl="text-white/60" /></h2>
          <div className="mt-8 max-w-md space-y-5 text-base leading-relaxed text-white/85"><RichText text={s.content} block /></div>
          {s.cta && <div className="mt-10"><Button link={s.cta} variant="dark" /></div>}
          {!!s.logos?.length && (
            <ul className="mt-10 flex flex-wrap gap-3">
              {s.logos.map((l) => <li key={l.id} className="grid h-14 w-28 place-items-center rounded-lg bg-white/15 p-3"><CmsImage media={l} className="max-h-8 w-auto brightness-0 invert" sizes="100px" /></li>)}
            </ul>
          )}
        </div>
        {phone && (
          <div className="relative mx-auto w-52 sm:w-64">
            <div className="absolute inset-x-[7%] top-[5%] bottom-0 overflow-hidden rounded-t-[2rem]"><CmsVideo media={s.video} className="h-full w-full object-cover" /></div>
            <CmsImage media={s.image} className="relative w-full" sizes="256px" alt="" />
            {toLines(s.tags).map((t, i) => (
              <span key={t} className="absolute rounded-full bg-black px-4 py-2 text-sm text-white shadow" style={[{ top: '12%', insetInlineEnd: '-30%' }, { top: '45%', insetInlineStart: '-20%' }, { bottom: '12%', insetInlineEnd: '-25%' }][i % 3]}>{t}</span>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function Industries({ s }: { s: IndustriesSection }) {
  return (
    <section className={`${container} mt-28`}>
      <Eyebrow text={s.title} />
      {s.paragraph && <p className="mt-6 max-w-2xl text-xl font-bold leading-relaxed text-primary-gray-900 md:text-2xl">{s.paragraph}</p>}
      <ul className="mt-12 flex snap-x gap-4 overflow-x-auto pb-4 [scrollbar-width:thin]">
        {s.items.map((it) => (
          <li key={it.id} className="group relative h-[420px] w-[300px] shrink-0 snap-start overflow-hidden rounded-2xl">
            <CmsImage media={it.image} fill sizes="300px" className="object-cover transition duration-500 group-hover:scale-105" />
            <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/80 via-black/20 to-transparent p-6 text-white">
              <h3 className="text-2xl font-bold">{it.title}</h3>
              {it.description && <p className="mt-2 max-h-0 overflow-hidden text-sm text-white/85 transition-all duration-500 group-hover:max-h-40 group-focus-within:max-h-40">{it.description}</p>}
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-10 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        {s.note && <p className="max-w-xl text-base text-primary-gray-700"><RichText text={s.note} hl="font-bold" /></p>}
        <Button link={s.cta} variant="primary" className="!px-6 !py-3 !text-base" />
      </div>
    </section>
  );
}

function Clients({ s }: { s: ClientsSection }) {
  const half = Math.ceil(s.cards.length / 2);
  const rows = [s.cards.slice(0, half), s.cards.slice(half)];
  return (
    <section className="my-24 overflow-hidden lg:mt-48">
      <h2 className={`${container} text-4xl font-bold leading-tight text-primary-gray-900`}><RichText text={s.title} /></h2>
      <div className="mt-12 space-y-6" dir="ltr">
        {rows.map((row, r) => (
          <div key={r} className="marquee flex w-max gap-6 hover:[animation-play-state:paused]" style={{ animationDuration: '60s', animationDirection: r ? 'reverse' : 'normal' }}>
            {[...row, ...row].map((c, i) => (
              <article key={`${c.id}-${i}`} aria-hidden={i >= row.length || undefined} className="flex w-[380px] shrink-0 flex-col rounded-2xl border border-primary-gray-200 bg-white p-6">
                <CmsImage media={c.logo} className="h-12 w-auto self-start object-contain" sizes="140px" alt={c.name || ''} />
                <p className="mt-5 flex-1 text-sm leading-relaxed text-primary-gray-700">{c.description}</p>
                <ul className="mt-5 flex gap-2">{toLines(c.badges).map((b) => <li key={b} className="rounded-full border border-primary-gray-200 px-3 py-1 text-sm text-primary-gray-600">{b}</li>)}</ul>
              </article>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}

function Faq({ s }: { s: FaqSection }) {
  return (
    <section className={`${container} mt-36 grid grid-cols-1 gap-10 lg:mt-56 lg:grid-cols-[1fr_1.2fr]`}>
      <h2 className="max-w-[15ch] text-4xl font-bold leading-tight text-primary-gray-900"><RichText text={s.title} /></h2>
      <div className="divide-y divide-primary-gray-200">
        {s.items.map((q) => (
          <details key={q.id} className="group py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-lg text-primary-gray-900 [&::-webkit-details-marker]:hidden">
              {q.question}<span aria-hidden="true" className="text-2xl transition group-open:rotate-45">+</span>
            </summary>
            <p className="mt-4 text-base leading-relaxed text-primary-gray-600">{q.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

function Contact({ s, locale }: { s: ContactSection; locale: Locale }) {
  const t = ui[locale];
  return (
    <section id="contact" className="mt-36 w-full scroll-mt-24 bg-primary-brand-25 px-4 py-16 md:px-6 lg:mt-40 lg:px-8 lg:py-28">
      <div className={`${container} grid grid-cols-1 gap-12 lg:grid-cols-[1fr_1.4fr]`}>
        <div>
          <h2 className="max-w-sm text-3xl font-bold leading-snug text-primary-gray-900">{s.title}</h2>
          {s.subtitle && <p className="mt-6 max-w-sm text-base text-primary-gray-700">{s.subtitle}</p>}
          {s.deckUrl && (
            <div className="relative mt-10 max-w-sm overflow-hidden rounded-xl bg-primary-brand-dark p-8 text-white">
              <p className="relative max-w-[14rem] text-lg">{s.deckTitle} <strong>{s.deckHighlight}</strong></p>
              <CmsLink link={{ label: s.deckLabel || 'Deck', url: s.deckUrl, openInNewTab: true }} className="relative mt-8 inline-flex rounded-full border border-white/20 bg-white/10 px-5 py-3 text-base hover:bg-white/20" />
            </div>
          )}
        </div>
        <div>
          <ContactForm
            locale={locale}
            budgets={toLines(s.budgetOptions)}
            labels={{
              name: s.nameLabel || 'Name', company: s.companyLabel || 'Company', email: s.emailLabel || 'Email', phone: s.phoneLabel || 'Phone',
              description: s.descriptionLabel || 'Project description', budget: s.budgetLabel || 'Budget', submit: s.submitLabel || 'Send',
              success: s.successMessage || '✓', sending: t.sending, error: t.error, required: t.required,
            }}
          />
          {s.bookCallUrl && (
            <div className="mt-6 flex flex-wrap items-center justify-end gap-4">
              <div className="flex -space-x-3 rtl:space-x-reverse">{(s.avatars || []).map((a) => <CmsImage key={a.id} media={a} alt="" sizes="36px" className="size-9 rounded-full border-2 border-white object-cover" />)}</div>
              <p className="text-base text-primary-gray-900">{s.bookCallText}{' '}
                <CmsLink link={{ label: s.bookCallLinkLabel || '', url: s.bookCallUrl, openInNewTab: true }} className="font-bold text-primary-brand-500 hover:underline" />
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/** Maps each Strapi dynamic-zone entry to its component. Unknown entries are skipped safely. */
export function Sections({ sections, locale }: { sections: Section[]; locale: Locale }) {
  return (
    <>
      {sections.map((s) => {
        const key = `${s.__component}-${s.id}`;
        switch (s.__component) {
          case 'sections.hero': return <Hero key={key} s={s} />;
          case 'sections.about': return <About key={key} s={s} />;
          case 'sections.portfolio': return <Portfolio key={key} s={s} />;
          case 'sections.expertise': return <Expertise key={key} s={s} />;
          case 'sections.key-services': return <KeyServices key={key} s={s} />;
          case 'sections.solutions': return <Solutions key={key} s={s} />;
          case 'sections.process': return <Process key={key} s={s} />;
          case 'sections.feature-split': return <FeatureSplit key={key} s={s} />;
          case 'sections.industries': return <Industries key={key} s={s} />;
          case 'sections.clients': return <Clients key={key} s={s} />;
          case 'sections.faq': return <Faq key={key} s={s} />;
          case 'sections.contact': return <Contact key={key} s={s} locale={locale} />;
          default:
            if (process.env.NODE_ENV !== 'production') console.warn('Unknown section', (s as { __component: string }).__component);
            return null;
        }
      })}
    </>
  );
}
