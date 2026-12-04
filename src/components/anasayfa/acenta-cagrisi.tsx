import Link from "next/link";
import { site } from "@/lib/site";

export function AcentaCagrisi() {
  return (
    <section aria-labelledby="acentalar-icin" className="mx-auto max-w-6xl px-4 pb-20 md:px-6">
      <div className="flex flex-col gap-6 rounded-3xl bg-ink px-6 py-10 text-white md:flex-row md:items-center md:justify-between md:px-10">
        <div className="max-w-2xl">
          <h2 id="acentalar-icin" className="font-display text-3xl font-semibold tracking-tight">
            Acenta mısınız?
          </h2>
          <p className="mt-3 leading-relaxed text-white/80">
            Turlarınız {site.name}’da listeleniyorsa ilanınızı ücretsiz sahiplenin ve bilgilerinizi güncel tutun.
            Satış her zaman sizin sitenizde olur.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-3">
          <Link
            href="/acentalar"
            className="rounded-full bg-white px-5 py-3 text-sm font-semibold text-ink transition hover:bg-brand-soft"
          >
            İlanımı sahiplen
          </Link>
          <Link
            href="/nasil-calisir"
            className="rounded-full border border-white/30 px-5 py-3 text-sm font-semibold text-white transition hover:border-white"
          >
            Nasıl çalışır?
          </Link>
        </div>
      </div>
    </section>
  );
}
