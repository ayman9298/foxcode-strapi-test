export const locales = ['en', 'ar'] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = (process.env.NEXT_PUBLIC_DEFAULT_LOCALE as Locale) || 'ar';

export const isLocale = (v: string): v is Locale => (locales as readonly string[]).includes(v);
export const dirOf = (l: Locale) => (l === 'ar' ? 'rtl' : 'ltr');
export const otherLocale = (l: Locale): Locale => (l === 'ar' ? 'en' : 'ar');

/** Small UI strings that are part of the template, not the content. */
export const ui = {
  en: { menu: 'Menu', close: 'Close', scrollTop: 'Back to top', sending: 'Sending…', error: 'Something went wrong. Please try again or email us.', required: 'Please check the highlighted fields.', skip: 'Skip to content' },
  ar: { menu: 'القائمة', close: 'إغلاق', scrollTop: 'العودة للأعلى', sending: 'جارٍ الإرسال…', error: 'حدث خطأ. حاول مرة أخرى أو راسلنا عبر البريد.', required: 'يرجى مراجعة الحقول المحددة.', skip: 'تخطَّ إلى المحتوى' },
} satisfies Record<Locale, Record<string, string>>;
