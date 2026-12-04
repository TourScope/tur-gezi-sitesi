import { kategoriBul, type Kategori } from "@/data/yerler";

/** Kategori rozeti: renk tek başına anlam taşımasın diye adı da yazar. */
export function KategoriRozeti({ kategori, kucuk = false }: { kategori: Kategori; kucuk?: boolean }) {
  const k = kategoriBul.get(kategori);
  if (!k) return null;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border border-line bg-surface font-semibold text-ink ${
        kucuk ? "px-2 py-0.5 text-[0.7rem]" : "px-2.5 py-1 text-xs"
      }`}
    >
      <span aria-hidden="true" className="h-2 w-2 rounded-full" style={{ backgroundColor: k.renk }} />
      {k.ad}
    </span>
  );
}

export function UnescoRozeti({ kucuk = false }: { kucuk?: boolean }) {
  return (
    <span
      title="UNESCO Dünya Mirası Listesi'nde"
      className={`inline-flex items-center rounded-full bg-ink font-semibold tracking-wide text-white ${
        kucuk ? "px-2 py-0.5 text-[0.7rem]" : "px-2.5 py-1 text-xs"
      }`}
    >
      UNESCO
    </span>
  );
}
