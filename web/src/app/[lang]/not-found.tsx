import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="container mx-auto flex min-h-[50vh] flex-col items-center justify-center gap-4 py-24 text-center">
      <p className="text-6xl font-bold text-primary-brand-500">404</p>
      <Link href="/" className="rounded-full bg-primary-brand-500 px-6 py-3 text-white">Home · الرئيسية</Link>
    </section>
  );
}
