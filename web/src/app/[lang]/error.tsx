'use client';

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="container mx-auto flex min-h-[50vh] flex-col items-center justify-center gap-4 py-24 text-center">
      <p className="text-xl font-bold">Something went wrong · حدث خطأ ما</p>
      <button onClick={reset} className="rounded-full bg-primary-brand-500 px-6 py-3 text-white">Retry · إعادة المحاولة</button>
    </section>
  );
}
