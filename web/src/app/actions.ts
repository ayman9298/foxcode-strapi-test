'use server';

import { createLead } from '@/lib/strapi';

export type LeadState = { status: 'idle' | 'success' | 'invalid' | 'error'; fields?: string[] };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^[+\d][\d\s()-]{6,19}$/;

/** Validates on the server (never trust the browser) and stores the lead in Strapi. */
export async function submitLead(_prev: LeadState, form: FormData): Promise<LeadState> {
  if (form.get('website')) return { status: 'success' }; // honeypot hit: pretend success
  const v = (k: string) => String(form.get(k) ?? '').trim();
  const data = {
    name: v('name'), company: v('company'), email: v('email'), phone: v('phone'),
    description: v('description'), budget: v('budget'), locale: v('locale') || 'en', source: 'website:home',
  };
  const bad: string[] = [];
  if (data.name.length < 2 || data.name.length > 120) bad.push('name');
  if (!data.company || data.company.length > 160) bad.push('company');
  if (!EMAIL.test(data.email)) bad.push('email');
  if (data.phone && !PHONE.test(data.phone)) bad.push('phone');
  if (data.description.length < 10 || data.description.length > 5000) bad.push('description');
  if (bad.length) return { status: 'invalid', fields: bad };
  try {
    await createLead(data);
    return { status: 'success' };
  } catch (e) {
    console.error('[lead] failed', e);
    return { status: 'error' };
  }
}
