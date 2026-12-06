// Gerçek ilanın sitede nasıl görüneceği: eskimiş bilgi gösterilmez, eskimeye yüz tutan işaretlenir.
// Eşikler: son kontrol 14 günü geçince "bilgi eski olabilir" etiketi, 30 günü geçince ilan gizlenir.
// Kalkışı kalmayan ya da kaldırılan ilan da gizlenir.
import type { Tarih, TurIlani } from "./tur-ilani";

export const ESKI_ETIKET_GUN = 14;
export const GIZLE_GUN = 30;

export type IlanGorunurlugu =
  | { durum: "guncel" }
  | { durum: "eski"; gunOnce: number }
  | { durum: "gizli"; neden: "kaldirildi" | "kalkis-yok" | "kontrol-cok-eski" };

const gunFarki = (a: Tarih, b: Tarih) => Math.floor((Date.parse(b) - Date.parse(a)) / 86_400_000);

export function ilanGorunurlugu(ilan: TurIlani, bugun: Tarih): IlanGorunurlugu {
  if (ilan.durum === "kaldirildi") return { durum: "gizli", neden: "kaldirildi" };
  if (!ilan.kalkislar.some((k) => k.tarih >= bugun)) return { durum: "gizli", neden: "kalkis-yok" };
  const gunOnce = gunFarki(ilan.sonKontrol, bugun);
  if (gunOnce > GIZLE_GUN) return { durum: "gizli", neden: "kontrol-cok-eski" };
  if (gunOnce > ESKI_ETIKET_GUN) return { durum: "eski", gunOnce };
  return { durum: "guncel" };
}

/** Sitede gösterilecek ilanlar (gizliler çıkarılmış). Gruplamadan önce bunu kullanın. */
export function gorunenIlanlar<T extends TurIlani>(ilanlar: readonly T[], bugun: Tarih): T[] {
  return ilanlar.filter((i) => ilanGorunurlugu(i, bugun).durum !== "gizli");
}
