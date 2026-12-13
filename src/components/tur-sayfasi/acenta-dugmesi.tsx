import { YonlendirIkonu } from "@/components/ikonlar";
import { dugmeSinifi } from "@/components/ui/dugme";
import type { Tur } from "@/data/turlar";

/**
 * Tur sayfasının tek dış düğmesi: turun acentanın sitesindeki sayfası. Satış ve rezervasyon her zaman orada olur.
 * Ücretli ilanın bağlantısı "sponsored" işaretlidir. Örnek veride acentanın sayfası olmadığı için düğme pasif görünür.
 */
export function AcentaDugmesi({ tur, kisa = false, className = "" }: { tur: Tur; kisa?: boolean; className?: string }) {
  const yazi = kisa ? "Acentaya" : "Acentanın sayfasına git";
  if (!tur.adres) {
    // Pasif hali ana düğmeyle aynı boyda, ama dolu değil kesik çizgili: tıklanmadığı ilk bakışta anlaşılsın.
    return (
      <span
        title="Örnek veri: acentanın sayfası yok"
        className={`inline-flex min-h-11 cursor-not-allowed items-center justify-center gap-2 whitespace-nowrap rounded-full border-2 border-dashed border-ink-soft/40 px-5 text-sm font-semibold text-ink-soft ${className}`}
      >
        {yazi}
        <YonlendirIkonu className="h-4 w-4" />
        <span className="sr-only">: örnek veri, {tur.acenta} sayfası yok</span>
      </span>
    );
  }
  return (
    <a
      href={tur.adres}
      target="_blank"
      rel={tur.reklam ? "sponsored noopener" : "noopener"}
      className={`${dugmeSinifi("ana")} whitespace-nowrap ${className}`}
    >
      {yazi}
      <YonlendirIkonu className="h-4 w-4" />
      <span className="sr-only">: {tur.acenta} (yeni sekmede açılır)</span>
    </a>
  );
}
