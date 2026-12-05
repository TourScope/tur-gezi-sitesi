import { useCallback, useMemo, useSyncExternalStore } from "react";

// Kaydedilen turlar (docs/sayfalar/turlar.md bölüm 5). Hesap yok: liste ziyaretçinin kendi tarayıcısında, yerel depoda
// (localStorage) durur ve hiçbir sunucuya gönderilmez. Depoda yalnızca tur kimlikleri vardır, kişisel veri yoktur
// (Araştırma'nın ön değerlendirmesi: kesinlikle gerekli bir özellik, onay bandı gerekmez).

const ANAHTAR = "kayitli-turlar";
/** Aynı sekmedeki bileşenlere haber verir; başka sekmeler tarayıcının "storage" olayıyla duyar. */
const OLAY = "kayitli-turlar-degisti";

/**
 * Depo kapalıysa (gizli pencere, engellenmiş site verisi) liste yalnızca bu sayfa açıkken bellekte tutulur.
 * Depoya yazılamadığı anlaşılınca okumalar da bellekten yapılır, eski değer geri gelmesin.
 */
let bellek = "[]";
let depoKapali = false;

function oku(): string {
  if (depoKapali) return bellek;
  try {
    return window.localStorage.getItem(ANAHTAR) ?? "[]";
  } catch {
    depoKapali = true;
    return bellek;
  }
}

/** Depodaki metni kimlik listesine çevirir; bozuk ya da beklenmeyen içerik boş liste sayılır. */
export function kimlikleriCoz(metin: string | null): string[] {
  if (!metin) return [];
  try {
    const deger: unknown = JSON.parse(metin);
    if (!Array.isArray(deger)) return [];
    return [...new Set(deger.filter((oge): oge is string => typeof oge === "string" && oge.length > 0))];
  } catch {
    return [];
  }
}

function yaz(idler: string[]) {
  bellek = JSON.stringify(idler);
  if (!depoKapali) {
    try {
      if (idler.length > 0) window.localStorage.setItem(ANAHTAR, bellek);
      else window.localStorage.removeItem(ANAHTAR);
    } catch {
      depoKapali = true;
    }
  }
  window.dispatchEvent(new Event(OLAY));
}

/** Şu anki kayıtlar, bileşen dışından okumak için (ör. sayfa ilk açıldığında listenin hangi turlarla başladığı). */
export function kayitliIdleriOku(): string[] {
  return kimlikleriCoz(oku());
}

function degistir(guncelle: (idler: string[]) => string[]) {
  yaz(guncelle(kimlikleriCoz(oku())));
}

/** En son kaydedilen başta. */
export const turuKaydet = (id: string) => degistir((idler) => [id, ...idler.filter((x) => x !== id)]);
export const kaydiSil = (id: string) => degistir((idler) => idler.filter((x) => x !== id));
export const kayitlariTemizle = () => yaz([]);

function abone(haber: () => void) {
  const depoOlayi = (olay: StorageEvent) => {
    if (olay.key === ANAHTAR || olay.key === null) haber();
  };
  window.addEventListener("storage", depoOlayi);
  window.addEventListener(OLAY, haber);
  return () => {
    window.removeEventListener("storage", depoOlayi);
    window.removeEventListener(OLAY, haber);
  };
}

/**
 * Kaydedilen turlar ve değiştirme işlevleri. Sayfa sunucuda hazırlanırken (statik derleme) liste bilinmez:
 * `hazir` false olur ve sayılar gösterilmez; tarayıcıda hemen gerçek liste gelir.
 */
export function useKayitliTurlar() {
  const metin = useSyncExternalStore(abone, oku, () => null);
  const idler = useMemo(() => kimlikleriCoz(metin), [metin]);
  const kayitliMi = useCallback((id: string) => idler.includes(id), [idler]);
  const kaydetVeyaSil = useCallback((id: string) => (idler.includes(id) ? kaydiSil(id) : turuKaydet(id)), [idler]);
  return { idler, hazir: metin !== null, kayitliMi, kaydetVeyaSil };
}
