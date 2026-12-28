'use client';

/**
 * Motion layer ported from the original foxcod.com build (Framer Motion + Lenis):
 * same variants, timings, springs and scroll offsets, but every text and image comes from Strapi.
 */
import Lenis from 'lenis';
import { AnimatePresence, motion, useMotionValue, useMotionValueEvent, useScroll, useSpring, useTransform, type MotionValue } from 'motion/react';
import { createContext, Fragment, useContext, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { CTA_ARROW, HERO_OUTLINES } from './hero-paths';

type M = { url: string; mime: string; alternativeText?: string | null; width?: number | null; height?: number | null } | null | undefined;

const useMedia = (q: string) =>
  useSyncExternalStore(
    (cb) => { const mq = window.matchMedia(q); mq.addEventListener('change', cb); return () => mq.removeEventListener('change', cb); },
    () => window.matchMedia(q).matches,
    () => false,
  );
const useIsMobile = (bp = 768) => useMedia(`(max-width: ${bp - 1}px)`);
const useReduced = () => useMedia('(prefers-reduced-motion: reduce)');

/* ---------------- smooth scroll (Lenis, original default settings) ---------------- */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    let raf = 0;
    const loop = (t: number) => { lenis.raf(t); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest('a[href*="#"]') as HTMLAnchorElement | null;
      if (!a) return;
      const id = a.hash; if (!id || a.pathname !== location.pathname) return;
      const el = document.querySelector(id); if (!el) return;
      e.preventDefault(); lenis.scrollTo(el as HTMLElement, { offset: -90 });
    };
    document.addEventListener('click', onClick);
    return () => { cancelAnimationFrame(raf); lenis.destroy(); document.removeEventListener('click', onClick); };
  }, []);
  return null;
}

/* ---------------- intro stage shared by header + hero ---------------- */
const StageCtx = createContext<{ stage: number; setStage: (n: number) => void }>({ stage: 2, setStage: () => {} });

export function IntroStage({ children }: { children: ReactNode }) {
  const [stage, setStage] = useState(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { const r = setTimeout(() => setStage(2), 0); return () => clearTimeout(r); }
    document.body.style.overflow = 'hidden';
    const t = setTimeout(() => { setStage(1); document.body.style.overflow = 'auto'; }, 1300);
    return () => { clearTimeout(t); document.body.style.overflow = ''; };
  }, []);
  return <StageCtx.Provider value={{ stage, setStage }}>{children}</StageCtx.Provider>;
}

export function HeaderReveal({ children }: { children: ReactNode }) {
  const { stage } = useContext(StageCtx);
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: stage >= 2 ? 1 : 0 }} transition={{ duration: 0.6, ease: 'easeOut' }}
      className={`sticky top-0 z-[60] ${stage >= 2 ? '' : 'pointer-events-none'}`}>
      {children}
    </motion.div>
  );
}

/* ---------------- hero ---------------- */
const draw = { hidden: { pathLength: 0, opacity: 1 }, visible: { pathLength: 1, opacity: 1, transition: { duration: 5, ease: 'easeInOut' as const } } };

function Outline({ i }: { i: 0 | 1 | 2 }) {
  const o = HERO_OUTLINES[i];
  return (
    <svg viewBox={o.viewBox} fill="none" className="h-full max-h-full w-full max-w-full" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <motion.path d={o.d} stroke="#2058E1" strokeWidth="1" variants={draw} initial="hidden" animate="visible" />
    </svg>
  );
}

export function HeroIntro({ title, paragraph, cta, stats, logos, poster, videoUrl }: {
  title: string; paragraph?: ReactNode; cta?: ReactNode; stats?: ReactNode; logos?: ReactNode; poster?: string; videoUrl?: string | null;
}) {
  const { stage, setStage } = useContext(StageCtx);
  const lg = useMedia('(min-width: 1024px)'), md = useMedia('(min-width: 768px) and (max-width: 1023px)'), sm = useIsMobile();
  const mask = sm ? '/mask-sm.svg' : md ? '/mask-md.svg' : '/mask.svg';
  const done = useRef(false);
  const lines = title.split('\n');
  return (
    <div className={`relative ${stage === 0 ? 'h-dvh overflow-y-hidden' : ''}`}>
      <section className="container mx-auto flex flex-col items-center pt-8 max-sm:px-5 lg:pt-11">
        <h1 className="max-w-[20ch] text-center text-[32px] font-bold leading-normal text-primary-gray-900 md:text-[42px] lg:text-[48px] lg:leading-[66px] rtl:leading-[1.8]">
          {lines.map((l, i) => (
            <span key={i} className="block overflow-hidden">
              <motion.span className="block" initial={{ y: '100%' }} animate={{ y: '0%' }}
                transition={{ duration: 0.8, delay: 2.5 + 0.2 * 0.8 * i, ease: [0.25, 0.46, 0.45, 0.94] }}>
                <Highlight text={l} />
              </motion.span>
            </span>
          ))}
        </h1>
        <motion.div className="mt-5 max-w-2xl text-center text-base text-primary-gray-900 md:text-body"
          initial={{ opacity: 0 }} animate={stage >= 2 ? { opacity: 1, transition: { ease: 'easeInOut', duration: 0.8, delay: 0.8 } } : { opacity: 0 }}>
          {paragraph}
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={stage >= 2 ? { opacity: 1, y: 0, transition: { ease: 'easeInOut', duration: 0.8, delay: 0.8 } } : { opacity: 0, y: 20 }}>
          {cta}
        </motion.div>
        <motion.div
          className="relative mt-[34px] h-[200px] w-full md:mt-[89px] md:min-h-[300px] lg:mt-[72px] rtl:mt-[54px]"
          initial="center"
          animate={stage >= 2 ? 'topLeft' : 'center'}
          variants={{
            center: { top: sm ? '-17rem' : '-10rem', scale: 0.9 },
            topLeft: { top: 0, scale: 1, transition: { type: 'spring', stiffness: 200, damping: 30, delay: 0.3 } },
          }}
        >
          <AnimatePresence mode="wait">
            {stage !== 2 && (
              <motion.div key="outline" className="absolute inset-0 flex items-center justify-center"
                initial={{ opacity: 1 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.5, ease: 'easeInOut' } }}>
                {lg && <Outline i={0} />}{md && <Outline i={1} />}{sm && <Outline i={2} />}
              </motion.div>
            )}
          </AnimatePresence>
          <AnimatePresence>
            {stage >= 1 && (
              <motion.div key="art" className="absolute inset-0 flex items-center justify-center"
                initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: 0.5 } }}
                onAnimationComplete={() => { if (stage === 1 && !done.current) { done.current = true; setStage(2); } }}
                style={{ WebkitMaskImage: `url("${mask}")`, maskImage: `url("${mask}")`, maskRepeat: 'no-repeat', WebkitMaskRepeat: 'no-repeat', maskPosition: 'center', WebkitMaskPosition: 'center', maskSize: 'contain', WebkitMaskSize: 'contain' }}>
                {videoUrl
                  ? <video className="absolute inset-0 h-full w-full object-cover" autoPlay loop muted playsInline poster={poster} aria-hidden="true"><source src={videoUrl} type="video/mp4" /></video>
                  // eslint-disable-next-line @next/next/no-img-element
                  : poster && <img src={poster} alt="" className="absolute inset-0 h-full w-full object-cover" />}
                <motion.div className="absolute inset-0 z-10" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 30 }}
                  style={{ background: 'linear-gradient(94.47deg, rgba(32,88,225,.231) 8.64%, #2058E1 86.26%, #2058E1 93.37%)' }} />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
        <motion.div className="w-full" initial={{ y: 70, opacity: 0 }}
          animate={stage >= 2 ? { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 100, damping: 30, delay: 1 } } : { y: 70, opacity: 0 }}>
          <div className="mt-14 flex w-full flex-col items-center gap-10 md:flex-row md:justify-between">
            {stats}{logos}
          </div>
        </motion.div>
      </section>
    </div>
  );
}

/** Magnetic CTA with the handwritten hover note (original "MagneticButton"). */
export function MagneticCta({ children, hoverText }: { children: ReactNode; hoverText?: string }) {
  const [hover, setHover] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0), my = useMotionValue(0);
  const x = useSpring(mx, { damping: 100, stiffness: 400 }), y = useSpring(my, { damping: 100, stiffness: 400 });
  useEffect(() => {
    const on = (e: MouseEvent) => {
      if (!ref.current) return;
      const r = ref.current.getBoundingClientRect();
      if (hover) { mx.set((e.clientX - (r.left + r.width / 2)) * 0.6); my.set((e.clientY - (r.top + r.height / 2)) * 0.6); }
      else { mx.set(0); my.set(0); }
    };
    document.addEventListener('mousemove', on);
    return () => document.removeEventListener('mousemove', on);
  }, [hover, mx, my]);
  return (
    <motion.div ref={ref} className="group relative" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} style={{ x, y }}>
      {children}
      <AnimatePresence>
        {hover && hoverText && (
          <motion.div className="absolute start-full ms-4 top-0 hidden items-center whitespace-nowrap text-sm font-medium lg:flex"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            <svg width="224" height="43" viewBox="0 0 224 43" className="absolute -top-10 start-0 -rotate-[10deg] rtl:-scale-x-100" fill="none" aria-hidden="true">
              {CTA_ARROW.map((d, i) => <path key={i} fillRule="evenodd" clipRule="evenodd" d={d} fill="#434D56" />)}
            </svg>
            <span className="hand absolute -top-10 start-20 text-lg">{hoverText}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/* ---------------- highlight helper (client-safe) ---------------- */
function Highlight({ text, hl = 'text-primary-brand-500' }: { text: string; hl?: string }) {
  return <>{text.split(/(\*[^*]+\*)/g).filter(Boolean).map((p, i) => p.startsWith('*') && p.endsWith('*') && p.length > 2
    ? <span key={i} className={hl}>{p.slice(1, -1)}</span> : <Fragment key={i}>{p}</Fragment>)}</>;
}

/* ---------------- moving progress line ---------------- */
export function MovingLine() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['end end', 'start start'] });
  const p = useSpring(useTransform(scrollYProgress, [0, 0.8], [0, 1]), { stiffness: 500, damping: 100 });
  return (
    <div ref={ref} className="mt-14 flex min-h-[450px] w-full flex-col items-center md:mt-16 lg:mt-11" aria-hidden="true">
      <div className="relative mb-2.5 flex items-center justify-center">
        <span className="absolute top-4 flex size-3">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary-brand-400 opacity-75" />
          <span className="relative z-20 inline-flex size-3 rounded-full bg-primary-brand-500" />
        </span>
        <svg width="45" height="45" viewBox="0 0 45 45" fill="none" className="absolute top-0 z-0 animate-spin" style={{ animationDuration: '5s' }}>
          <circle cx="22.5" cy="22.5" r="22.5" fill="none" strokeDasharray="4 4" stroke="currentColor" className="text-primary-gray-300" />
        </svg>
      </div>
      <svg width="3" height="453" viewBox="0 0 3 453" fill="none" className="relative z-10 mt-3">
        <line x1="1.5" y1="0" x2="1.5" y2="453" stroke="url(#ml_bg)" strokeWidth="1" strokeLinecap="round" />
        <motion.path d="M1.5 0L1.5 453" stroke="url(#ml_fg)" strokeWidth="3" strokeLinecap="round" style={{ pathLength: p }} />
        <defs>
          <linearGradient id="ml_fg" x1="-0.5" y1="0" x2="-0.5" y2="453" gradientUnits="userSpaceOnUse"><stop stopColor="#2058E1" /><stop offset="0.9" stopColor="#2058E1" stopOpacity="0" /></linearGradient>
          <linearGradient id="ml_bg" x1="0" y1="0" x2="0" y2="453" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#D0D5DD" /><stop offset="0.7" stopColor="#D0D5DD" /><stop offset="1" stopColor="#D0D5DD" stopOpacity="0" /></linearGradient>
        </defs>
      </svg>
    </div>
  );
}

/* ---------------- word-by-word scroll reveal (original MagicText) ---------------- */
function Word({ children, progress, range, cls, on }: { children: string; progress: MotionValue<number>; range: [number, number]; cls: string; on: string }) {
  const o = useTransform(progress, range, [0, 1]);
  return (
    <span className={`relative me-1 mt-2 font-bold ${cls}`}>
      <span className="absolute text-content-light">{children}</span>
      <motion.span className={`relative z-50 ${on}`} style={{ opacity: o }}>{children}</motion.span>
    </span>
  );
}
export function MagicText({ text, className = '', wordClass = 'text-2xl', onClass = 'text-primary-gray-900' }: { text: string; className?: string; wordClass?: string; onClass?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const mobile = useIsMobile();
  const { scrollYProgress: a } = useScroll({ target: ref, offset: ['start 0.5', 'end 0.4'] });
  const { scrollYProgress: b } = useScroll({ target: ref, offset: ['start 0.5', 'start 0.25'] });
  const words = text.replace(/\*/g, '').split(/\s+/).filter(Boolean);
  return (
    <p ref={ref} className={`flex flex-wrap justify-start ${className}`} aria-label={text.replace(/\*/g, '')}>
      {words.map((w, i) => (
        <Word key={i} progress={mobile ? a : b} range={[i / words.length, (i + 1) / words.length]} cls={wordClass} on={onClass}>{w}</Word>
      ))}
    </p>
  );
}

/* ---------------- counting number (spring, starts in view) ---------------- */
export function CountingNumber({ value, className }: { value: string; className?: string }) {
  const m = value.match(/^([^\d]*)([\d.]+)(.*)$/);
  const target = m ? parseFloat(m[2]) : 0;
  const decimals = m && m[2].includes('.') ? m[2].split('.')[1].length : 0;
  const ref = useRef<HTMLSpanElement>(null);
  const mv = useMotionValue(0);
  const s = useSpring(mv, { stiffness: 90, damping: 50 });
  useEffect(() => {
    const el = ref.current; if (!el || !m) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { mv.set(target); io.disconnect(); } });
    io.observe(el);
    return () => io.disconnect();
  }, [m, mv, target]);
  useMotionValueEvent(s, 'change', (v) => { if (ref.current) ref.current.textContent = decimals ? v.toFixed(decimals) : String(Math.round(v)); });
  if (!m) return <span className={className}>{value}</span>;
  return <span className={className} dir="ltr">{m[1]}<span ref={ref}>{decimals ? (0).toFixed(decimals) : '0'}</span>{m[3]}</span>;
}

/* ---------------- avatar marquee rows with rotating highlight ---------------- */
export function AvatarRows({ avatars }: { avatars: { url: string }[] }) {
  const rows = [avatars.slice(0, 8), avatars.slice(8, 16)].filter((r) => r.length);
  const [hi, setHi] = useState<number[]>(rows.map((_, i) => (i === 0 ? 2 : 1)));
  useEffect(() => {
    const t = setInterval(() => setHi((h) => h.map((x, i) => (x + 1) % rows[i].length)), 4000);
    return () => clearInterval(t);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows.length]);
  const cfg = [{ d: '15s', dir: 'normal' }, { d: '20s', dir: 'reverse' }];
  return (
    <div className="w-full space-y-2 pb-0 md:pb-8" dir="ltr" aria-hidden="true">
      {rows.map((row, r) => (
        <div key={r} className="relative flex w-full overflow-hidden">
          <div className="flex gap-2.5 [--gap:0.625rem]">
            {[0, 1, 2, 3].map((k) => (
              <div key={k} className="animate-marquee flex shrink-0 gap-2.5" style={{ animationDuration: cfg[r % 2].d, animationDirection: cfg[r % 2].dir }}>
                {row.map((a, i) => (
                  <div key={i} className="rounded-full" style={{ border: '4px solid rgba(248,248,248,.05)' }}>
                    <div className="relative rounded-full" style={{ border: '2px solid rgba(255,255,255,.4)' }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={a.url} alt="" width={40} height={40} className="size-10 rounded-full object-cover" loading="lazy" />
                      <div className={`absolute inset-0 rounded-full mix-blend-color transition-colors duration-500 ease-in-out ${hi[r] === i ? 'bg-primary-brand-500' : 'bg-[#d9e3fc]'}`} />
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------------- sticky portfolio with layered mockups ---------------- */
type Layer = { cls: string; x: number; delay: number; w: number };
export const PORTFOLIO_LAYOUTS: Record<string, { main: { w: number }; layers: Layer[] }> = {
  'oman-oil': { main: { w: 295 }, layers: [
    { cls: 'absolute top-4 left-16 z-0', x: -50, delay: 0.15, w: 337 },
    { cls: 'absolute top-[45%] -translate-y-[45%] z-20 rounded-2xl', x: 0, delay: 0.3, w: 420 }] },
  'al-yusr': { main: { w: 295 }, layers: [
    { cls: 'absolute top-[45%] z-10', x: -50, delay: 0.15, w: 343 },
    { cls: 'absolute bottom-4 md:bottom-8 z-10', x: 50, delay: 0.3, w: 406 }] },
  ifit: { main: { w: 295 }, layers: [
    { cls: 'absolute top-8 right-20 md:right-24 z-10 rotate-12', x: 50, delay: 0.1, w: 126 },
    { cls: 'absolute top-8 left-20 md:left-24 z-0 -rotate-12', x: 50, delay: 0.2, w: 126 },
    { cls: 'absolute bottom-10 md:bottom-14 z-10', x: 50, delay: 0.3, w: 339 }] },
  tamluk: { main: { w: 550 }, layers: [
    { cls: 'absolute top-10 md:top-20 left-6 z-0', x: -50, delay: 0.15, w: 238 },
    { cls: 'absolute bottom-8 right-4 z-10', x: 50, delay: 0.3, w: 255 }] },
};

type Project = { title: string; description?: string; tags: string[]; logo: M; image: M; layers: M[]; layout?: string | null; bgColor?: string | null };

function Mockup({ p, active }: { p: Project; active: boolean }) {
  const L = PORTFOLIO_LAYOUTS[p.layout || ''] || PORTFOLIO_LAYOUTS['oman-oil'];
  return (
    <div className="relative flex h-full w-full items-center justify-center" dir="ltr">
      {p.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={p.image.url} alt={p.image.alternativeText || ''} className="absolute bottom-0 left-1/2 z-10 max-w-[80%] -translate-x-1/2 object-contain max-md:!w-[46%]" style={{ width: L.main.w }} loading="lazy" />
      )}
      {(p.layers || []).map((m, i) => {
        const c = L.layers[i]; if (!m || !c) return null;
        return (
          <motion.div key={i} className={`${c.cls} origin-center`} initial="initial" animate={active ? 'animate' : 'initial'}
            variants={{
              initial: { scale: 0, x: c.x, opacity: 0 },
              animate: { scale: 1, x: 0, opacity: 1, transition: { type: 'spring', stiffness: 260, damping: 20, delay: c.delay } },
            }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={m.url} alt="" className="object-contain max-md:!w-[45%]" style={{ width: c.w }} loading="lazy" />
          </motion.div>
        );
      })}
    </div>
  );
}

export function StickyPortfolio({ projects }: { projects: Project[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [cur, setCur] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    const pts = projects.map((_, i) => i / projects.length);
    setCur(pts.reduce((b, p, i) => (Math.abs(v - p) < Math.abs(v - pts[b]) ? i : b), 0));
  });
  const mobile = useIsMobile(1024);
  return (
    <div className="mt-16 flex flex-col md:mt-24" ref={ref}>
      <div className="flex flex-col justify-between gap-5 lg:flex-row">
        <div className="basis-1/2">
          <div className="w-full lg:h-[200px]" />
          {projects.map((p, i) => (
            <div key={i} className={i ? 'mt-[130px] lg:mt-[240px]' : ''}>
              <div className="mx-auto block h-[256px] basis-1/2 overflow-hidden rounded-xl text-center md:h-[550px] lg:hidden" style={{ backgroundColor: p.bgColor || '#D4EFF9' }}>
                <Mockup p={p} active />
              </div>
              <motion.div className="relative max-w-[50ch]" initial={{ opacity: mobile ? 1 : 0 }} animate={mobile ? { opacity: 1 } : { opacity: cur === i ? 1 : 0.3 }} transition={{ duration: 0.5 }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {p.logo && <img src={p.logo.url} alt={p.logo.alternativeText || ''} width={150} height={50} className="mt-10 h-[50px] w-[150px] object-contain object-left rtl:object-right lg:mt-0" />}
                <h3 className="mt-10 text-2xl font-semibold leading-normal text-primary-gray-900 md:text-4xl md:leading-[42px] rtl:font-bold">{p.title}</h3>
                {p.description && <p className="mt-4 text-base leading-normal text-content-secondary">{p.description}</p>}
                <ul className="mt-10 flex flex-wrap gap-2">
                  {p.tags.map((t) => <li key={t} className="rounded-full border border-content-border bg-white px-4 py-2 text-sm text-primary-gray-900">{t}</li>)}
                </ul>
              </motion.div>
            </div>
          ))}
        </div>
        <div className="mx-auto hidden h-[550px] basis-1/2 overflow-hidden rounded-xl text-center lg:sticky lg:top-[25dvh] lg:block">
          <div className="relative h-full w-full">
            {projects.map((p, i) => (
              <motion.div key={i} className="absolute inset-0 h-full w-full" style={{ backgroundColor: p.bgColor || '#D4EFF9' }}
                initial={{ opacity: 0 }} animate={{ opacity: cur === i ? 1 : 0 }} transition={{ duration: 0.8, ease: 'easeInOut' }}>
                <Mockup p={p} active={cur === i} />
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- expertise accordion with video overlay ---------------- */
type Expertise = { title: string; text?: string; bullets: string[]; icon: M };
function ExpertiseCard({ s, open, onToggle, video }: { s: Expertise; open: boolean; onToggle: () => void; video?: string }) {
  return (
    <motion.div className="relative min-h-72 overflow-hidden rounded-lg p-8 rtl:min-h-64" initial={false} animate={{ backgroundColor: open ? 'rgba(0,0,0,0)' : '#F8FAFF' }} transition={{ duration: 0.3 }}>
      <AnimatePresence>
        {open && (
          <motion.div className="absolute inset-0 z-0 overflow-hidden rounded-lg" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            <div className="absolute inset-0 z-[1] bg-[#344054]/90 mix-blend-multiply" />
            {video && <video autoPlay loop muted playsInline className="h-full w-full object-cover" aria-hidden="true"><source src={video} type="video/mp4" /></video>}
          </motion.div>
        )}
      </AnimatePresence>
      <div className="relative z-10 flex items-start justify-between">
        <div className="relative flex size-16 items-center justify-center overflow-hidden rounded-2xl bg-secondary-dark p-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {s.icon && <img src={s.icon.url} alt="" className="max-h-9 max-w-9 object-contain" />}
        </div>
        <button type="button" onClick={onToggle} aria-expanded={open} aria-label={s.title}
          className="grid size-11 place-items-center rounded-full border border-content-border bg-white transition hover:bg-white">
          {open
            ? <svg width="20" height="20" viewBox="0 0 24 24" stroke="black" strokeWidth="2" fill="none"><path d="M5 12h14" /></svg>
            : <motion.svg whileHover={{ rotate: 90 }} transition={{ duration: 0.3 }} width="20" height="20" viewBox="0 0 24 24" stroke="black" strokeWidth="2" fill="none"><path d="M5 12h14M12 5v14" /></motion.svg>}
        </button>
      </div>
      <motion.h3 className="relative z-10 mt-6 text-xl font-bold leading-normal lg:leading-7" animate={{ color: open ? '#FFFFFF' : '#000000' }} transition={{ duration: 0.3 }}>{s.title}</motion.h3>
      <motion.p className="relative z-10 mt-4 text-lg leading-6" animate={{ color: open ? '#FFFFFF' : '#434D56' }} transition={{ duration: 0.3 }}>{s.text}</motion.p>
      <AnimatePresence>
        {open && s.bullets.length > 0 && (
          <motion.div className="relative z-10 overflow-hidden" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }}>
            <ul className="mt-[42px] grid list-inside list-disc grid-cols-1 gap-3 text-white lg:grid-cols-2">
              {s.bullets.map((b, i) => (
                <motion.li key={b} className="text-base" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.05 * i, ease: 'easeOut' }}>{b}</motion.li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
export function ExpertiseGrid({ items, video }: { items: Expertise[]; video?: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const toggle = (i: number) => setOpen((o) => (o === i ? null : i));
  const col = (odd: number) => items.map((s, i) => ({ s, i })).filter(({ i }) => i % 2 === odd);
  return (
    <div className="mt-10 grid max-w-full gap-8 md:mt-16 md:grid-cols-2">
      {[0, 1].map((c) => (
        <div key={c} className="flex flex-col gap-8">
          {col(c).map(({ s, i }) => <ExpertiseCard key={i} s={s} open={open === i} onToggle={() => toggle(i)} video={video} />)}
        </div>
      ))}
    </div>
  );
}

/* ---------------- key services: parallax cards ---------------- */
const SERVICE_STYLE = [
  { overlay: 'bg-[linear-gradient(201.64deg,#2c2e59c1_14.2%,#747af5_98.81%)]', cls: '' },
  { overlay: '', cls: 'bg-primary-brand-900' },
  { overlay: '', cls: 'bg-primary-brand-500', color: 'bg-[linear-gradient(#2058e100_0%,#2058e1_100%)]' },
  { overlay: 'bg-[#141d2f40]', cls: '' },
];
function ServiceCard({ i, text, image, video, progress, mobile }: { i: number; text: ReactNode; image?: string; video?: string; progress: MotionValue<number>; mobile: boolean }) {
  const y = useSpring(useTransform(progress, [0, 1], mobile ? [0, 0] : i % 2 === 0 ? [-40, 40] : [40, -40]), { stiffness: 100, damping: 30, mass: 0.8 });
  const iy = useSpring(useTransform(progress, [0, 1], mobile ? [0, 0] : i === 1 || i === 2 ? [15, -15] : [0, 0]), { stiffness: 80, damping: 25, mass: 1 });
  const st = SERVICE_STYLE[i % 4];
  return (
    <motion.div className={`relative flex h-[250px] w-[340px] rounded-lg px-9 py-[30px] md:w-[280px] ${i === 2 ? 'order-first md:order-none' : ''} ${st.cls}`} style={{ alignItems: i % 2 === 0 ? 'end' : undefined, y }}>
      <p className="relative z-20 max-w-[15ch] text-start text-h3 leading-normal text-white lg:leading-[32px]">{text}</p>
      {st.overlay && <div className={`absolute inset-0 z-10 rounded-lg ${st.overlay}`} />}
      {st.color && <div className={`absolute inset-0 z-10 rounded-lg ${st.color}`} />}
      {video
        ? <video autoPlay loop muted playsInline className="absolute inset-0 z-0 h-full w-full rounded-lg object-cover" aria-hidden="true"><source src={video} type="video/mp4" /></video>
         
        : image && <motion.img src={image} alt="" loading="lazy" className="absolute left-0 h-full w-full rounded-lg" style={{ top: i === 2 ? -100 : 0, objectFit: i === 2 ? 'contain' : 'cover', objectPosition: 'right', zIndex: 0, y: iy }} />}
      {i === 2 && <div className="absolute inset-0 h-44 w-full rounded-lg bg-gradient-to-b from-[#2058E1]/0 to-[#2058E1]" />}
    </motion.div>
  );
}
export function AnimatedServices({ items, video }: { items: { text: ReactNode; image?: string }[]; video?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const mobile = useIsMobile();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.6', 'end 0.4'] });
  return (
    <div ref={ref} className="mt-[121px] grid grid-cols-1 flex-wrap content-center justify-center justify-items-center gap-8 md:mt-[81px] md:grid-cols-2 md:gap-y-32 lg:mt-[100px] lg:grid-cols-4 lg:gap-8">
      {items.map((it, i) => <ServiceCard key={i} i={i} text={it.text} image={it.image} video={!it.image ? video : undefined} progress={scrollYProgress} mobile={mobile} />)}
    </div>
  );
}

/* ---------------- agile process: sliding steps + growing dividers ---------------- */
function Step({ n, j, label, progress, rtl, mobile }: { n: number; j: number; label: string; progress: MotionValue<number>; rtl: boolean; mobile: boolean }) {
  const x = useSpring(useTransform(progress, [1, 0], rtl ? [-((j + 1) * 1), -15 * j] : [0, (j + 1) * 15]), { stiffness: 100, damping: 30, mass: 0.8 });
  return (
    <motion.li className="relative flex w-fit items-center gap-2 rounded-[72px] border border-content-border bg-white py-[9px] pe-4 ps-2"
      style={{ marginTop: 16, marginInlineStart: `${20 * j}px`, x: mobile || j === 0 ? 0 : x }}>
      <span className="flex size-8 items-center justify-center rounded-full bg-content-border">{n}</span>
      <span className="text-base font-medium">{label}</span>
    </motion.li>
  );
}
export function ProcessSteps({ phases, rtl }: { phases: { title: string; steps: string[] }[]; rtl: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref });
  const mobile = useIsMobile();
  const h = useTransform(scrollYProgress, [1, 0], ['0%', '100%']);
  let n = 0;
  const numbered = phases.map((p) => ({ ...p, nums: p.steps.map(() => ++n) }));
  return (
    <div ref={ref} className="mt-[40px] grid grid-cols-1 justify-between gap-4 border-t border-content-border max-sm:divide-y max-sm:divide-primary-gray-200 md:mt-[60px] md:grid-cols-2 lg:grid-cols-9">
      {numbered.map((p, i) => (
        <div key={p.title} className={`relative flex flex-1 ${i === 0 ? 'lg:col-span-3' : 'lg:col-span-2'}`}>
          <div className="pb-6">
            <p className="my-8 text-[20px] font-bold">{p.title}</p>
            <ol>{p.steps.map((s, j) => <Step key={s} n={p.nums[j]} j={j} label={s} progress={scrollYProgress} rtl={rtl} mobile={mobile} />)}</ol>
          </div>
          {i < phases.length - 1 && <motion.div className="absolute end-0 top-0 w-px bg-content-border max-sm:hidden" style={{ height: h }} />}
        </div>
      ))}
    </div>
  );
}

/* ---------------- stacked sticky feature cards ---------------- */
function StackCard({ i, total, progress, children, className }: { i: number; total: number; progress: MotionValue<number>; children: ReactNode; className?: string }) {
  const mobile = useIsMobile();
  const target = 1 - (total - i) * 0.05;
  const scale = useTransform(progress, [0.25 * i, 1], mobile ? [1, 1] : [1, target]);
  return (
    <div className="top-0 mb-8 mt-16 flex w-full items-center justify-center md:sticky md:mb-12 md:mt-24 md:h-screen lg:top-[5rem] lg:mb-0 lg:mt-16 xl:mt-0">
      <motion.div className={`relative my-4 h-fit w-full overflow-hidden rounded-lg md:my-6 lg:my-8 ${className || ''}`}
        style={mobile ? undefined : { scale, top: `calc(-3vh + ${60 * i}px)` }}>
        {children}
      </motion.div>
    </div>
  );
}
export function CardStack({ cards }: { cards: { node: ReactNode; className?: string }[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  return (
    <div ref={ref} className="relative">
      <div className="mt-16 w-full md:mt-24 md:min-h-dvh lg:mt-32">
        {cards.map((c, i) => <StackCard key={i} i={i} total={cards.length} progress={scrollYProgress} className={c.className}>{c.node}</StackCard>)}
      </div>
    </div>
  );
}

/* ---------------- industries: pinned section that scrolls cards sideways ---------------- */
export function IndustriesScroller({ head, cards, rtl }: { head: ReactNode; cards: { title: string; description?: string; image?: string }[]; rtl: boolean }) {
  const outer = useRef<HTMLDivElement>(null), track = useRef<HTMLDivElement>(null), view = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(2400);
  const [dist, setDist] = useState(0);
  const [short, setShort] = useState(false);
  useEffect(() => {
    const on = () => {
      setHeight(3 * window.innerHeight); setShort(window.innerHeight < 875);
      if (track.current && view.current) setDist(track.current.scrollWidth - view.current.clientWidth);
    };
    on(); window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  const { scrollYProgress } = useScroll({ target: outer, offset: ['start start', 'end start'] });
  const x = useTransform(scrollYProgress, [0, 0.7, 1], rtl ? ['0px', `${dist}px`, `${dist}px`] : ['0px', `-${dist}px`, `-${dist}px`]);
  return (
    <div ref={outer} className="relative" style={{ height }}>
      <div className={`sticky flex min-h-screen flex-col justify-center gap-16 md:py-14 lg:py-20 ${short ? 'top-12 !gap-2' : 'top-8'}`}>
        <div className="max-w-[70ch]">{head}</div>
        <div ref={view} className="relative flex items-center overflow-hidden py-8 ltr:-mr-[calc(49vw-50%)] rtl:-ml-[calc(49vw-50%)]">
          <div className="pointer-events-none absolute inset-y-0 z-20 from-white to-transparent ltr:left-0 ltr:bg-gradient-to-r rtl:right-0 rtl:bg-gradient-to-l md:w-1/6 lg:w-1/12" />
          <motion.div ref={track} style={{ x }} className="flex flex-row gap-4 px-4">
            {cards.map((c) => (
              <motion.div key={c.title} className="relative h-[415px] w-[300px] shrink-0 cursor-pointer overflow-hidden rounded-xl" initial="initial" whileHover="hover" tabIndex={0}>
                <motion.div className="absolute inset-0 z-0 overflow-hidden" variants={{ initial: { scale: 1 }, hover: { scale: 1.1 } }} transition={{ type: 'spring', stiffness: 300, damping: 30 }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {c.image && <img src={c.image} alt={c.title} className="h-full w-full object-cover" loading="lazy" />}
                </motion.div>
                <div className="absolute inset-0 z-10 bg-gradient-to-t from-black/70 to-transparent" />
                <div className="relative z-20 flex h-full flex-col justify-end p-6">
                  <motion.p className="w-full text-center text-2xl font-semibold text-white" variants={{ initial: { y: 0, marginBottom: 0 }, hover: { y: -10, marginBottom: 8 } }} transition={{ type: 'spring', stiffness: 400, damping: 25, mass: 0.8 }}>{c.title}</motion.p>
                  <motion.div className="overflow-hidden" variants={{ initial: { height: 0, opacity: 0 }, hover: { height: 'auto', opacity: 1 } }} transition={{ type: 'spring', stiffness: 400, damping: 25, mass: 0.8 }}>
                    <p className="mx-auto max-w-64 text-center text-sm text-white">{c.description}</p>
                  </motion.div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- FAQ toggle ---------------- */
export function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-primary-gray-200 py-4 last:border-b-0 ltr:max-w-3xl rtl:max-w-2xl">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-center justify-between gap-6 text-start text-lg text-primary-gray-900">
        {q}
        <motion.span aria-hidden="true" animate={{ rotate: open ? 45 : 0 }} transition={{ duration: 0.3 }} className="text-2xl">+</motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: 'easeInOut' }} className="overflow-hidden">
            <p className="pt-4 text-base leading-relaxed text-primary-gray-600">{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ---------------- cookie consent ---------------- */
export function CookieBanner({ t, privacyUrl }: { t: { title: string; text: string; agreement: string; privacy: string; accept: string; decline: string }; privacyUrl?: string }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    let v: string | null = null;
    try { v = localStorage.getItem('cookie-consent'); } catch { /* storage blocked */ }
    if (!v) { const id = setTimeout(() => setShow(true), 2500); return () => clearTimeout(id); }
  }, []);
  const choose = (v: string) => { try { localStorage.setItem('cookie-consent', v); } catch { /* ignore */ } setShow(false); };
  return (
    <AnimatePresence>
      {show && (
        <motion.div role="dialog" aria-label={t.title} className="fixed bottom-4 start-4 z-[70] w-[calc(100%-2rem)] max-w-sm rounded-xl border border-primary-gray-200 bg-white p-5 shadow-xl"
          initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 50 }} transition={{ duration: 0.3, ease: 'easeOut' }}>
          <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} transition={{ delay: 0.1, duration: 0.2 }} className="text-2xl" aria-hidden="true">🍪</motion.div>
          <motion.h3 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.3 }} className="mt-3 font-bold text-primary-gray-900">{t.title}</motion.h3>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3, duration: 0.3 }} className="mt-2 text-sm text-primary-gray-600">{t.text}</motion.p>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4, duration: 0.3 }} className="mt-2 text-sm text-primary-gray-600">
            {t.agreement} {privacyUrl ? <a href={privacyUrl} className="text-primary-brand-500 underline">{t.privacy}</a> : t.privacy}
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.3 }} className="mt-4 flex gap-2">
            <button type="button" onClick={() => choose('accepted')} className="rounded-full bg-primary-brand-500 px-5 py-2 text-sm font-medium text-white hover:bg-primary-brand-700">{t.accept}</button>
            <button type="button" onClick={() => choose('declined')} className="rounded-full bg-primary-brand-50 px-5 py-2 text-sm font-medium text-primary-gray-700 hover:bg-primary-brand-100">{t.decline}</button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ---------------- generic reveal on scroll ---------------- */
export function Reveal({ children, className, delay = 0, y = 40 }: { children: ReactNode; className?: string; delay?: number; y?: number }) {
  const reduced = useReduced();
  if (reduced) return <div className={className}>{children}</div>;
  return (
    <motion.div className={className} initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-80px' }} transition={{ duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94], delay }}>
      {children}
    </motion.div>
  );
}
