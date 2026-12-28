import type {
  AboutSection, ClientsSection, ContactSection, ExpertiseSection, FaqSection, FeatureSplitSection, HeroSection,
  IndustriesSection, KeyServicesSection, PortfolioSection, ProcessSection, Section, SolutionsSection,
} from '@/lib/types';
import { toLines } from '@/lib/types';
import { dirOf, ui, type Locale } from '@/lib/i18n';
import { Button, CmsImage, CmsLink, CmsVideo, Eyebrow, RichText } from './ui';
import { ContactForm } from './client';
import {
  AnimatedServices, AvatarRows, CardStack, CountingNumber, ExpertiseGrid, FaqItem, HeroIntro, IndustriesScroller,
  MagicText, MagneticCta, MovingLine, ProcessSteps, Reveal, StickyPortfolio,
} from './motion';

const container = 'container mx-auto max-sm:px-5';

function Hero({ s }: { s: HeroSection }) {
  return (
    <HeroIntro
      title={s.title}
      videoUrl={s.videoUrl}
      poster={s.artwork?.url}
      paragraph={s.paragraph}
      cta={s.cta && (
        <MagneticCta hoverText={s.ctaHoverText}>
          <Button link={s.cta} className="mt-6 !px-[28px] !py-4 lg:mt-10" />
        </MagneticCta>
      )}
      stats={
        <dl className="flex gap-4 max-sm:flex-col">
          {s.stats.map((st) => (
            <div key={st.id} className="flex flex-col-reverse">
              <dt className="text-body">{st.label}</dt>
              <dd className="text-body font-bold text-primary-gray-900" dir="ltr">{st.value}</dd>
            </div>
          ))}
        </dl>
      }
      logos={!!s.logos?.length && (
        <ul className="flex flex-wrap items-center justify-center gap-10">
          {s.logos.map((l) => <li key={l.id}><CmsImage media={l} className="h-7 w-auto object-contain" sizes="110px" /></li>)}
        </ul>
      )}
    />
  );
}

function About({ s }: { s: AboutSection }) {
  return (
    <section className="mt-[172px] flex flex-col items-center justify-center gap-4 text-center md:mt-[140px] lg:mt-[95px]">
      {s.intro && <p className={`${container} mt-2.5 max-w-lg text-base text-primary-gray-900 md:text-body`}><RichText text={s.intro} hl="" /></p>}
      <MovingLine />
      <div className="relative mt-16 w-full overflow-hidden pb-[63px] pt-[70px] md:pb-[100px] md:pt-[100px] lg:pb-[180px] lg:pt-[144px]">
        <CmsVideo media={s.backgroundVideo} className="absolute inset-0 z-0 h-full w-full object-cover" />
        <div aria-hidden className="absolute inset-0 z-0" style={{ background: 'linear-gradient(151deg, #131F3C 42.66%, rgba(19,31,60,.7) 87.83%)' }} />
        <div className={`${container} relative flex flex-col items-center`}>
          <Reveal><h2 className="text-center text-3xl font-bold text-white md:text-h2 lg:leading-[48px]"><RichText text={s.title} hl="text-[#BCCFFF]" /></h2></Reveal>
          {s.paragraph && <Reveal delay={0.1}><p className="mt-4 max-w-xl text-center text-body text-white">{s.paragraph}</p></Reveal>}
          <div className="mx-auto mt-[61px] grid grid-cols-1 gap-6 md:mt-[59px] md:auto-rows-[12rem] md:grid-cols-2 lg:mt-[88px] lg:grid-cols-3">
            {s.stats.map((st, i) => (
              <Reveal key={st.id} delay={0.08 * i}
                className={`glass relative flex h-full min-w-[290px] flex-col justify-end overflow-hidden rounded-lg p-4 text-start md:p-8 ${i === 0 ? '!px-0 pt-0 md:col-span-full md:row-span-2 lg:col-span-1' : ''}`}>
                {i === 0 && <div className="flex-1 pb-0 md:pb-8"><AvatarRows avatars={s.avatars || []} /></div>}
                <div className={i === 0 ? 'px-4 md:px-8' : ''}>
                  <p className="text-[56px] font-medium text-white"><CountingNumber value={st.value} /></p>
                  <p className="text-lg text-white">{st.label}</p>
                </div>
              </Reveal>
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
        <div className="text-start">
          <p className="text-base font-medium text-primary-gray-900 md:text-lg"><RichText text={s.title} hl="" /></p>
          {s.paragraph && <div className="mt-4 max-w-3xl md:mt-8"><MagicText text={s.paragraph} wordClass="text-xl md:text-2xl" /></div>}
        </div>
        <StickyPortfolio projects={s.projects.map((p) => ({
          title: p.title, description: p.description, tags: toLines(p.tags), logo: p.clientLogo, image: p.image,
          layers: p.layers || [], layout: p.layout, bgColor: p.bgColor,
        }))} />
      </div>
    </section>
  );
}

function Expertise({ s }: { s: ExpertiseSection }) {
  return (
    <section className={`${container} mt-[118px] md:mt-[100px] lg:mt-[144px]`}>
      <Reveal>
        <Eyebrow text={s.title} className="md:text-lg" />
        {s.paragraph && <h2 className="mt-3 max-w-xl text-xl font-bold leading-snug text-primary-gray-900 md:text-2xl">{s.paragraph}</h2>}
      </Reveal>
      <ExpertiseGrid video={s.overlayVideo?.url}
        items={s.items.map((it) => ({ title: it.title, text: it.text, bullets: toLines(it.bullets), icon: it.icon }))} />
    </section>
  );
}

function KeyServices({ s }: { s: KeyServicesSection }) {
  return (
    <section className={`${container} mt-[137px] md:mt-[121px] lg:mt-[176px]`}>
      <Reveal><h2 className="text-4xl font-bold leading-tight text-primary-gray-900"><RichText text={s.title} /></h2></Reveal>
      <AnimatedServices video={s.video?.url} items={s.items.map((it) => ({ text: <RichText text={it.text} hl="" />, image: it.image?.url }))} />
    </section>
  );
}

function Solutions({ s }: { s: SolutionsSection }) {
  return (
    <section className="relative mt-[100px] w-full overflow-hidden bg-[#19243F] pb-[86px] pt-[54px] md:mt-[135px] lg:mt-[289px] lg:pt-[104px]">
      <CmsVideo media={s.backgroundVideo} className="absolute inset-0 z-0 h-full w-full object-cover" />
      <div aria-hidden className="absolute inset-0 z-0 bg-gradient-to-b from-[#19243F]/90 to-[#19243F]" />
      <div className={`${container} relative z-10`}>
        <div className="text-start md:w-[70ch]">
          <p className="text-base font-medium leading-normal text-white/90 md:text-lg lg:leading-6"><RichText text={s.title} hl="" /></p>
          {s.paragraph && <MagicText text={s.paragraph} className="mt-3" onClass="text-white" />}
        </div>
        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {s.items.map((it, i) => (
            <Reveal key={it.id} delay={0.06 * i} className="glass flex min-h-64 flex-col justify-between rounded-lg p-6">
              <h3 className="text-xl font-bold text-white">{it.title}</h3>
              {it.text && <p className="text-base text-white/80">{it.text}</p>}
            </Reveal>
          ))}
        </div>
        {s.cta && <div className="mt-14 flex justify-center"><MagneticCta><Button link={s.cta} variant="dark" /></MagneticCta></div>}
      </div>
    </section>
  );
}

function Process({ s, locale }: { s: ProcessSection; locale: Locale }) {
  return (
    <section className={`${container} mt-[80px] md:mt-[116px] lg:mt-[192px]`}>
      <p className="text-base font-medium text-primary-gray-900 md:text-lg"><RichText text={s.title} hl="" /></p>
      {s.paragraph && <div className="mt-4 max-w-3xl"><MagicText text={s.paragraph} /></div>}
      <ProcessSteps rtl={dirOf(locale) === 'rtl'} phases={s.phases.map((p) => ({ title: p.title, steps: toLines(p.steps) }))} />
      <Reveal>
        <dl className="relative mt-14 grid gap-8 overflow-hidden rounded-2xl bg-primary-brand-dark px-10 py-8 sm:grid-cols-3 lg:pe-[30%]" style={{ backgroundImage: 'url(/agile-process-background.png)', backgroundRepeat: 'no-repeat', backgroundPosition: 'right center', backgroundSize: 'auto 100%' }}>
          {s.metrics.map((m) => (
            <div key={m.id} className="flex flex-col-reverse">
              <dt className="text-base text-white">{m.label}</dt>
              <dd className="text-4xl font-bold text-white"><CountingNumber value={`${m.value}${m.symbol || ''}`} /></dd>
            </div>
          ))}
        </dl>
      </Reveal>
    </section>
  );
}

function FeatureCard({ s, index }: { s: FeatureSplitSection; index: number }) {
  const phone = s.variant === 'phone';
  return (
    <div className="flex min-h-[500px] w-full flex-wrap md:min-h-[600px] lg:min-h-[700px] lg:flex-nowrap">
      {!phone && (
        <>
          <div className="absolute inset-0 z-[-1] rounded-lg bg-[#1A49BED6]" />
          <CmsVideo media={s.video} className="absolute inset-0 z-[-2] h-full w-full object-cover" />
        </>
      )}
      <div className="z-10 flex w-full flex-col gap-[24px] p-6 md:gap-[42px] md:p-[42px] lg:w-1/2 lg:p-[82px]">
        <h3 className="text-2xl font-bold text-white md:text-4xl rtl:font-black"><RichText text={s.title} hl={index === 0 ? 'text-[#b8bac0]' : 'text-[#BBC7E4]'} /></h3>
        <div className={`space-y-5 text-base leading-[24px] text-primary-error-25 md:text-lg ${index === 0 ? 'lg:max-w-md' : 'lg:max-w-lg'}`}><RichText text={s.content} block /></div>
        {s.cta && <div className="w-fit"><MagneticCta><Button link={s.cta} variant="dark" /></MagneticCta></div>}
        {!!s.logos?.length && (
          <ul className="grid grid-cols-2 gap-6 md:grid-cols-4 lg:gap-6">
            {s.logos.map((l) => (
              <li key={l.id} className="flex items-center justify-center rounded-lg border border-[rgba(19,31,60,0.08)] bg-[rgba(19,31,60,0.14)] p-4 backdrop-blur-xl md:min-w-32">
                <CmsImage media={l} className="h-auto max-h-8 w-auto object-contain" sizes="120px" />
              </li>
            ))}
          </ul>
        )}
      </div>
      {phone && s.image && (
        <div className="relative mt-8 min-h-[400px] w-full flex-shrink-0 md:mt-0 md:min-h-0 lg:w-1/2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/elevating.svg" alt="" className="absolute -top-[40%] right-10 z-0 max-w-full md:-top-[10%]" aria-hidden="true" />
          <div className="relative -bottom-14 flex w-full justify-center md:-bottom-5 lg:absolute lg:right-[10%]">
            <div className="relative max-w-[280px] md:max-w-full">
              <CmsVideo media={s.video} className="absolute left-[16%] top-[6%] z-10 h-full w-[75%] rounded-t-[40px] object-cover" />
              <CmsImage media={s.image} className="relative z-20 -mb-5 w-[255px] object-contain md:w-[400px]" sizes="400px" alt="" />
              {toLines(s.tags).map((t, i) => (
                <span key={t} className={`absolute z-30 rounded-full border border-white/[0.23] bg-black/55 px-4 py-2 text-sm text-white backdrop-blur-[4.6px] ${['right-[-20px] top-[15%] md:right-[-60px]', '-left-4 top-[45%] md:left-[10px]', 'bottom-[20%] right-[-20px] md:right-[-40px]'][i % 3]}`}>{t}</span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Industries({ s, locale }: { s: IndustriesSection; locale: Locale }) {
  return (
    <section className={`${container} mt-[120px] lg:mt-[80px] 2xl:mt-0`}>
      <IndustriesScroller
        rtl={dirOf(locale) === 'rtl'}
        head={<>
          <p className="text-base font-medium text-primary-gray-900 md:text-lg"><RichText text={s.title} hl="" /></p>
          {s.paragraph && <MagicText text={s.paragraph} className="mt-4" />}
        </>}
        cards={s.items.map((it) => ({ title: it.title, description: it.description, image: it.image?.url }))}
      />
      <div>
        {s.note && <p className="max-w-[50ch] text-body text-primary-gray-900"><RichText text={s.note} hl="font-bold" /></p>}
        <Button link={s.cta} variant="primary" className="mt-6 !px-6 !py-3 !text-base md:!text-lg" />
      </div>
    </section>
  );
}

function Clients({ s }: { s: ClientsSection }) {
  const half = Math.ceil(s.cards.length / 2);
  const rows = [s.cards.slice(0, half), s.cards.slice(half)];
  return (
    <section className="my-[100px] overflow-clip lg:mt-[200px]">
      <Reveal><h2 className={`${container} text-4xl font-bold leading-tight text-primary-gray-900`}><RichText text={s.title} /></h2></Reveal>
      <div className="mt-12 space-y-6" dir="ltr">
        {rows.map((row, r) => (
          <div key={r} className="marquee flex w-max gap-6 hover:[animation-play-state:paused]" style={{ animationDuration: '60s', animationDirection: r ? 'reverse' : 'normal' }}>
            {[...row, ...row].map((c, i) => (
              <article key={`${c.id}-${i}`} aria-hidden={i >= row.length || undefined} className="flex w-[380px] shrink-0 flex-col rounded-2xl border border-primary-gray-200 bg-white p-6 transition-shadow hover:shadow-lg">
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
    <section className={`${container} mt-[148px] grid grid-cols-1 justify-center gap-10 md:mt-[212px] lg:mt-[224px] lg:grid-cols-[1fr_1.4fr]`}>
      <Reveal><h2 className="max-w-[15ch] text-4xl font-bold capitalize leading-normal text-primary-gray-900 lg:leading-[48px]"><RichText text={s.title} /></h2></Reveal>
      <div className="flex flex-col">
        {s.items.map((q) => <FaqItem key={q.id} q={q.question} a={q.answer} />)}
      </div>
    </section>
  );
}

function Contact({ s, locale }: { s: ContactSection; locale: Locale }) {
  const t = ui[locale];
  return (
    <section id="contact" className="mt-[148px] w-full scroll-mt-24 bg-primary-brand-25 px-4 py-16 md:mt-[186px] md:px-6 lg:mt-[160px] lg:px-8">
      <div className={`${container} grid grid-cols-1 gap-12 lg:grid-cols-[1fr_1.4fr]`}>
        <Reveal>
          <h2 className="max-w-sm text-3xl font-bold leading-snug text-primary-gray-900">{s.title}</h2>
          {s.subtitle && <p className="mt-6 max-w-sm text-base text-primary-gray-700">{s.subtitle}</p>}
          {s.deckUrl && (
            <div className="relative mt-10 max-w-sm overflow-hidden rounded-xl bg-primary-brand-dark p-8 text-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/contact.png" alt="" className="absolute -bottom-6 end-0 h-full w-auto opacity-90" aria-hidden="true" />
              <p className="relative max-w-[14rem] text-lg">{s.deckTitle} <strong>{s.deckHighlight}</strong></p>
              <CmsLink link={{ label: s.deckLabel || 'Deck', url: s.deckUrl, openInNewTab: true }} className="relative mt-8 inline-flex rounded-full border border-white/20 bg-white/10 px-5 py-3 text-base hover:bg-white/20" />
            </div>
          )}
        </Reveal>
        <Reveal delay={0.1}>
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
        </Reveal>
      </div>
    </section>
  );
}

/** Maps Strapi dynamic-zone entries to components. Consecutive feature-split sections become one sticky card stack. */
export function Sections({ sections, locale }: { sections: Section[]; locale: Locale }) {
  const out: React.ReactNode[] = [];
  for (let i = 0; i < sections.length; i++) {
    const s = sections[i];
    const key = `${s.__component}-${s.id}`;
    switch (s.__component) {
      case 'sections.hero': out.push(<Hero key={key} s={s} />); break;
      case 'sections.about': out.push(<About key={key} s={s} />); break;
      case 'sections.portfolio': out.push(<Portfolio key={key} s={s} />); break;
      case 'sections.expertise': out.push(<Expertise key={key} s={s} />); break;
      case 'sections.key-services': out.push(<KeyServices key={key} s={s} />); break;
      case 'sections.solutions': out.push(<Solutions key={key} s={s} />); break;
      case 'sections.process': out.push(<Process key={key} s={s} locale={locale} />); break;
      case 'sections.feature-split': {
        const group: FeatureSplitSection[] = [];
        while (i < sections.length && sections[i].__component === 'sections.feature-split') group.push(sections[i++] as FeatureSplitSection);
        i--;
        out.push(
          <section key={key} className={container}>
            <CardStack cards={group.map((g, gi) => ({ className: g.variant === 'phone' ? 'bg-[#131F3C] md:p-5' : 'md:p-5', node: <FeatureCard s={g} index={gi} /> }))} />
          </section>,
        );
        break;
      }
      case 'sections.industries': out.push(<Industries key={key} s={s} locale={locale} />); break;
      case 'sections.clients': out.push(<Clients key={key} s={s} />); break;
      case 'sections.faq': out.push(<Faq key={key} s={s} />); break;
      case 'sections.contact': out.push(<Contact key={key} s={s} locale={locale} />); break;
      default:
        if (process.env.NODE_ENV !== 'production') console.warn('Unknown section', (s as { __component: string }).__component);
    }
  }
  return <>{out}</>;
}
