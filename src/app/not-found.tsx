import Link from "next/link";

export default function SayfaBulunamadi() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-24 text-center md:px-6">
      <p className="text-sm font-semibold text-brand">404</p>
      <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight text-ink">Bu sayfayı bulamadık</h1>
      <p className="mt-4 text-lg text-ink-soft">Adres değişmiş ya da sayfa henüz hazır değil.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="rounded-full bg-brand px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-strong"
        >
          Ana sayfaya dön
        </Link>
        <Link
          href="/turlar"
          className="rounded-full border border-line bg-surface px-5 py-3 text-sm font-semibold text-ink transition hover:border-brand"
        >
          Turlara göz at
        </Link>
      </div>
    </section>
  );
}
