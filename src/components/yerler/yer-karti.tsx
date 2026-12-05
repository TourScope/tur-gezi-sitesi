import Link from "next/link";
import { KategoriRozeti, UnescoRozeti } from "@/components/yerler/rozetler";
import { YerCizimi } from "@/components/yerler/yer-cizimi";
import { turSayisi, type Yer } from "@/data/yerler";

type Props = {
  yer: Yer;
  vurgulu?: boolean;
  onVurgula?: (slug: string | null) => void;
  /** Başlığın düzeyi (listede h2, yer sayfasındaki "Yakındaki yerler"de h3). */
  baslikDuzeyi?: "h2" | "h3";
};

/**
 * Gezilecek yer kartı: çizim, ad, il, rozetler, tek cümle özet ve "N tur uğruyor". Kartın tamamı yer sayfasını açar.
 * Sunucuda da çizilir (yer sayfası); `onVurgula` yalnızca listede, istemcide verilir.
 */
export function YerKarti({ yer, vurgulu = false, onVurgula, baslikDuzeyi = "h2" }: Props) {
  const sayi = turSayisi(yer.slug);
  const Baslik = baslikDuzeyi;
  return (
    <article
      id={`yer-${yer.slug}`}
      onMouseEnter={onVurgula && (() => onVurgula(yer.slug))}
      onMouseLeave={onVurgula && (() => onVurgula(null))}
      className={`group relative flex h-full flex-col overflow-hidden rounded-xl border bg-surface shadow-sm transition hover:shadow-lg ${
        vurgulu ? "border-ink ring-2 ring-ink" : "border-line"
      }`}
    >
      <div className="relative aspect-[16/9] overflow-hidden bg-paper">
        <YerCizimi kategori={yer.kategoriler[0]} className="h-full w-full transition duration-300 group-hover:scale-[1.03]" />
        {yer.unesco && (
          <span className="absolute right-2.5 top-2.5">
            <UnescoRozeti kucuk />
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col px-3.5 pb-3 pt-3">
        <Baslik className="text-base font-bold leading-snug text-ink">
          <Link
            href={`/yerler/${yer.slug}/`}
            onFocus={onVurgula && (() => onVurgula(yer.slug))}
            onBlur={onVurgula && (() => onVurgula(null))}
            className="after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-brand"
          >
            {yer.ad}
          </Link>
        </Baslik>
        <p className="text-sm text-ink-soft">{yer.il}</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {yer.kategoriler.map((k) => (
            <KategoriRozeti key={k} kategori={k} kucuk />
          ))}
        </div>
        <p className="mt-2 line-clamp-2 text-sm text-ink-soft">{yer.ozet}</p>
        <div className="mt-auto pt-3">
          {sayi > 0 ? (
            <Link
              href={`/turlar/?yer=${yer.slug}`}
              className="relative z-10 inline-flex text-sm font-semibold text-brand hover:text-brand-strong hover:underline"
            >
              {sayi} tur uğruyor
            </Link>
          ) : (
            <span className="text-sm text-ink-soft">Şu an uğrayan tur yok</span>
          )}
        </div>
      </div>
    </article>
  );
}
