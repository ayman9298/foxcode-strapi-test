'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import { submitLead, type LeadState } from '@/app/actions';

/** Counts up when scrolled into view. Accepts values like "+1.7m", "$3bn+", "21M+", "60". */
export function Counter({ value, className }: { value: string; className?: string }) {
  const m = value.match(/^([^\d]*)([\d.]+)(.*)$/);
  const target = m ? parseFloat(m[2]) : 0;
  const decimals = m && m[2].includes('.') ? m[2].split('.')[1].length : 0;
  const [n, setN] = useState(target);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!m || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = ref.current; if (!el) return;
    setN(0);
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (t: number) => {
        const p = Math.min(1, (t - t0) / 1400);
        setN(target * (1 - Math.pow(1 - p, 3)));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  if (!m) return <span className={className}>{value}</span>;
  return <span ref={ref} className={className} dir="ltr">{m[1]}{n.toFixed(decimals)}{m[3]}</span>;
}

export function BackToTop({ label }: { label: string }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => setShow(window.scrollY > 800);
    window.addEventListener('scroll', on, { passive: true }); on();
    return () => window.removeEventListener('scroll', on);
  }, []);
  return (
    <button type="button" aria-label={label} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className={`fixed bottom-6 end-6 z-50 grid size-14 place-items-center rounded-full bg-primary-brand-500 text-white shadow-lg transition-all duration-300 hover:bg-primary-brand-700 ${show ? 'opacity-100' : 'pointer-events-none translate-y-4 opacity-0'}`}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m18 15-6-6-6 6" /></svg>
    </button>
  );
}

type FormLabels = {
  name: string; company: string; email: string; phone: string; description: string;
  budget: string; submit: string; success: string; sending: string; error: string; required: string;
};

export function ContactForm({ locale, labels, budgets }: { locale: string; labels: FormLabels; budgets: string[] }) {
  const [state, action, pending] = useActionState<LeadState, FormData>(submitLead, { status: 'idle' });
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => { if (state.status === 'success') formRef.current?.reset(); }, [state]);
  const err = (f: string) => state.status === 'invalid' && state.fields?.includes(f);
  const field = (name: string, label: string, type = 'text', auto?: string) => (
    <label className="relative block">
      <span className="sr-only">{label}</span>
      <input name={name} type={type} autoComplete={auto} required={name !== 'phone'} placeholder={label} aria-invalid={err(name) || undefined}
        className={`peer h-14 w-full rounded-full border bg-white px-5 pt-4 text-base text-primary-gray-900 outline-none transition placeholder:text-transparent focus:border-primary-brand-500 focus:ring-4 focus:ring-primary-brand-50 ${err(name) ? 'border-primary-error-600' : 'border-primary-gray-300'}`} />
      <span className="pointer-events-none absolute start-5 top-1.5 text-xs text-primary-gray-500 transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-sm peer-focus:top-1.5 peer-focus:text-xs">{label}</span>
    </label>
  );
  return (
    <form ref={formRef} action={action} noValidate className="space-y-4 rounded-2xl bg-white p-2 sm:p-4">
      <input type="hidden" name="locale" value={locale} />
      {/* honeypot: bots fill it, humans never see it */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <div className="grid gap-4 sm:grid-cols-2">
        {field('name', labels.name, 'text', 'name')}
        {field('company', labels.company, 'text', 'organization')}
        {field('email', labels.email, 'email', 'email')}
        {field('phone', labels.phone, 'tel', 'tel')}
      </div>
      <label className="relative block">
        <span className="sr-only">{labels.description}</span>
        <textarea name="description" required rows={4} placeholder={labels.description} aria-invalid={err('description') || undefined}
          className={`peer w-full rounded-2xl border bg-white px-5 pb-3 pt-7 text-base outline-none transition placeholder:text-transparent focus:border-primary-brand-500 focus:ring-4 focus:ring-primary-brand-50 ${err('description') ? 'border-primary-error-600' : 'border-primary-gray-300'}`} />
        <span className="pointer-events-none absolute start-5 top-2 text-xs text-primary-gray-500">{labels.description}</span>
      </label>
      <fieldset>
        <legend className="mb-3 text-base text-primary-gray-700">{labels.budget}</legend>
        <div className="flex flex-wrap gap-2">
          {budgets.map((b, i) => (
            <label key={b} className="cursor-pointer">
              <input type="radio" name="budget" value={b} defaultChecked={i === 0} className="peer sr-only" />
              <span dir="ltr" className="inline-flex items-center gap-2 rounded-full border border-primary-gray-200 px-4 py-2.5 text-base text-primary-gray-600 transition peer-checked:border-primary-brand-500 peer-checked:text-primary-brand-500 peer-focus-visible:ring-4 peer-focus-visible:ring-primary-brand-50">{b}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <button type="submit" disabled={pending}
        className="h-14 w-full rounded-full bg-primary-brand-500 text-base font-medium text-white transition hover:bg-primary-brand-700 disabled:opacity-60">
        {pending ? labels.sending : labels.submit}
      </button>
      <p role="status" aria-live="polite" className="min-h-6 text-sm">
        {state.status === 'success' && <span className="text-primary-success-positive">{labels.success}</span>}
        {state.status === 'invalid' && <span className="text-primary-error-600">{labels.required}</span>}
        {state.status === 'error' && <span className="text-primary-error-600">{labels.error}</span>}
      </p>
    </form>
  );
}

/** Background video that only downloads when it scrolls near the viewport (keeps first load light). */
export function LazyVideo({ src, type, className }: { src: string; type: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { rootMargin: '300px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <video ref={ref} className={className} autoPlay={on} loop muted playsInline preload="none" aria-hidden="true">
      {on && <source src={src} type={type} />}
    </video>
  );
}
