"use client";

import Link from "next/link";
import { KalpIkonu } from "@/components/turlar/kaydet-dugmesi";
import { useKayitliTurlar } from "@/lib/kayitlar";

/**
 * Üst menüdeki kalp: kaydedilen tur sayısı ve kaydedilenler listesi (turlar.md bölüm 5). Sayfa sunucuda
 * hazırlanırken sayı bilinmez; tarayıcıda yerel depodan okununca görünür.
 */
export function KayitliTurlarBaglantisi() {
  const { idler, hazir } = useKayitliTurlar();
  const sayi = hazir ? idler.length : 0;
  return (
    <Link
      href="/turlar/?kayitli=1"
      title="Kaydedilen turlar"
      className="inline-flex h-10 min-w-10 items-center justify-center gap-1.5 rounded-full px-2.5 text-sm font-semibold text-ink transition hover:bg-surface"
    >
      <KalpIkonu dolu={sayi > 0} className={`h-5 w-5 ${sayi > 0 ? "text-accent" : ""}`} />
      {sayi > 0 && (
        <span aria-hidden="true" className="tabular-nums">
          {sayi}
        </span>
      )}
      <span className="sr-only">Kaydedilen turlar ({sayi})</span>
    </Link>
  );
}
