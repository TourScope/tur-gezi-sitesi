"use client";

import { useSyncExternalStore } from "react";
import { bugunuBul } from "@/lib/bugun";

/** Sıradaki kalkışlar listesinin bir satırı: yazılar sunucuda hazırlanır, burada yalnızca tarihe göre süzülür. */
export type KalkisSatiri = { tarih: string; yazi: string; gun: string; donemler: string[] };

const uzunTarih = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

const abonelikYok = () => () => {};

/**
 * Site her gece yeniden hazırlanıyor ama sayfa bir gün önceki kalabilir: ilk çizimde (ve JavaScript yoksa) sitenin
 * hazırlandığı gün kullanılır, tarayıcıda hemen ziyaretçinin bugününe geçilir.
 */
function useBugun(hazirlanmaGunu: string): string {
  return useSyncExternalStore(abonelikYok, bugunuBul, () => hazirlanmaGunu);
}

/** Fiyat kutusundaki "Sıradaki kalkışlar": geçmiş tarihler ziyaretçinin bugününe göre düşer. */
export function SiradakiKalkislar({ satirlar, hazirlanmaGunu }: { satirlar: KalkisSatiri[]; hazirlanmaGunu: string }) {
  const bugun = useBugun(hazirlanmaGunu);
  const gelecek = satirlar.filter((satir) => satir.tarih >= bugun);
  if (gelecek.length === 0) return <p className="mt-2 text-sm text-ink-soft">Şu an yayında kalkış tarihi yok.</p>;
  return (
    <ul className="mt-2 space-y-1.5 text-sm text-ink">
      {gelecek.map((satir) => (
        <li key={satir.tarih} className="flex flex-wrap items-baseline justify-between gap-x-3">
          <span>
            {satir.yazi} <span className="text-ink-soft">{satir.gun}</span>
          </span>
          {satir.donemler.length > 0 && (
            <span className="rounded-full bg-accent-soft px-2 text-xs font-semibold leading-5 text-ink">
              {satir.donemler.join(", ")}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

/** Örnek veride son kontrol "kaç gün önce" diye tutuluyor; tarihi ziyaretçinin bugününden geriye sayılır. */
export function SonKontrolTarihi({ gunOnce, hazirlanmaGunu }: { gunOnce: number; hazirlanmaGunu: string }) {
  const bugun = useBugun(hazirlanmaGunu);
  const tarih = new Date(`${bugun}T12:00:00Z`);
  tarih.setUTCDate(tarih.getUTCDate() - gunOnce);
  return <>{uzunTarih.format(tarih)}</>;
}
