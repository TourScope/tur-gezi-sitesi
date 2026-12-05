import { YonlendirIkonu } from "@/components/ikonlar";
import type { Tur } from "@/data/turlar";

/**
 * Tur sayfasının tek dış düğmesi: turun acentanın sitesindeki sayfası. Satış ve rezervasyon her zaman orada olur.
 * Ücretli ilanın bağlantısı "sponsored" işaretlidir. Örnek veride acentanın sayfası olmadığı için düğme pasif görünür.
 */
export function AcentaDugmesi({ tur, kisa = false, className = "" }: { tur: Tur; kisa?: boolean; className?: string }) {
  const yazi = kisa ? "Acentaya" : "Acentanın sayfasına git";
  const sinif = `inline-flex min-h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-5 text-sm font-semibold transition ${className}`;
  if (!tur.adres) {
    return (
      <span title="Örnek veri: acentanın sayfası yok" className={`${sinif} cursor-not-allowed border-2 border-dashed border-ink-soft/40 text-ink-soft`}>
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
      className={`${sinif} bg-brand text-white hover:bg-brand-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand`}
    >
      {yazi}
      <YonlendirIkonu className="h-4 w-4" />
      <span className="sr-only">: {tur.acenta} (yeni sekmede açılır)</span>
    </a>
  );
}
