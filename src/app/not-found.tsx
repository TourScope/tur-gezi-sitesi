import Link from "next/link";
import { dugmeSinifi } from "@/components/ui/dugme";

export default function SayfaBulunamadi() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-24 text-center md:px-6">
      <p className="text-sm font-semibold text-brand">404</p>
      <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight text-ink">Bu sayfayı bulamadık</h1>
      <p className="mt-4 text-lg text-ink-soft">Adres değişmiş ya da sayfa henüz hazır değil.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className={dugmeSinifi("ana")}
        >
          Ana sayfaya dön
        </Link>
        <Link
          href="/turlar"
          className={dugmeSinifi("ikincil")}
        >
          Turlara göz at
        </Link>
      </div>
    </section>
  );
}
